import { describe, it, expect, afterEach, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import Button from "@/components/Button";

afterEach(cleanup);

describe("Button", () => {
  it("押すと、渡した処理が1回呼ばれる", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>復習した！</Button>);

    // すぐ終わる処理でも、元の表示に戻るのは少し後なので、actで待つ
    await act(async () => {
      fireEvent.click(screen.getByRole("button"));
    });

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("処理が終わるまで「送信中...」と表示し、終わると元の文字に戻って、もう一度押せる", async () => {
    // resolve()を呼ぶまで終わらない処理を用意する
    const { promise, resolve } = Promise.withResolvers<void>();
    const onClick = vi.fn(() => promise);
    render(<Button onClick={onClick}>復習した！</Button>);
    const button = screen.getByRole("button");

    fireEvent.click(button);
    expect(button.textContent).toBe("送信中...");

    await act(async () => resolve());
    expect(button.textContent).toBe("復習した！");

    // 文字が戻っても押せないことがあるので、もう一度押せることも確かめる
    await act(async () => {
      fireEvent.click(button);
    });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("送信中にもう一度押しても、処理は呼ばれない", async () => {
    const { promise, resolve } = Promise.withResolvers<void>();
    const onClick = vi.fn(() => promise);
    render(<Button onClick={onClick}>復習した！</Button>);
    const button = screen.getByRole("button");

    // 画面が更新される前に、続けて2回押す
    act(() => {
      fireEvent.click(button);
      fireEvent.click(button);
    });
    // 処理を終わらせてから数える
    await act(async () => resolve());

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("処理が失敗したあとも元の文字に戻り、もう一度押せる", async () => {
    const { promise, reject } = Promise.withResolvers<void>();
    // 1回目は失敗し、2回目からは何もせずに終わる
    const onClick = vi.fn().mockReturnValueOnce(promise);
    render(<Button onClick={onClick}>復習した！</Button>);
    const button = screen.getByRole("button");

    fireEvent.click(button);
    expect(button.textContent).toBe("送信中...");

    // この文のエラーは、vitest.config.mtsで無視している。文を変えるときは、両方をそろえる
    await act(async () => reject(new Error("テスト用の失敗")));
    expect(button.textContent).toBe("復習した！");

    await act(async () => {
      fireEvent.click(button);
    });
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it("disabledのときは、押しても処理が呼ばれない", () => {
    const onClick = vi.fn();
    render(
      <Button onClick={onClick} disabled>
        完了済み
      </Button>,
    );

    fireEvent.click(screen.getByRole("button"));

    expect(onClick).not.toHaveBeenCalled();
  });
});
