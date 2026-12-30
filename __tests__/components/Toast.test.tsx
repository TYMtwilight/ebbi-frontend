import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import Toast from "@/components/Toast";

// 本当に5秒待たなくて済むよう、時計を偽物に替えて、自分で進める
beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

// 時計を進め、画面に反映されるまで待つ
function advance(ms: number) {
  act(() => {
    vi.advanceTimersByTime(ms);
  });
}

describe("Toast", () => {
  it("5秒の直前は表示され、5秒たつと消える", () => {
    render(<Toast message="完了しました" />);
    const toast = screen.getByRole("status");

    advance(4999);
    expect(toast.textContent).toBe("完了しました");

    advance(1);
    // 文字だけを調べると、空の箱が残っていても気づけないので、要素がないことを確かめる
    expect(toast.firstChild).toBeNull();
  });

  it("表示中に文字を変えると、5秒を数え直す", () => {
    const { rerender } = render(<Toast message="1つ目" />);
    const toast = screen.getByRole("status");

    advance(3000);
    rerender(<Toast message="2つ目" />);

    // 最初から数えると7999ミリ秒。数え直していなければ、もう消えている
    advance(4999);
    expect(toast.textContent).toBe("2つ目");

    advance(1);
    expect(toast.firstChild).toBeNull();
  });

  it("空に戻してから同じ文字を入れると、もう一度表示される", () => {
    const { rerender } = render(<Toast message="完了しました" />);
    const toast = screen.getByRole("status");

    advance(5000);
    expect(toast.firstChild).toBeNull();

    rerender(<Toast message="" />);
    rerender(<Toast message="完了しました" />);
    expect(toast.textContent).toBe("完了しました");
  });

  it("画面から外れると、タイマーが止まる", () => {
    const { unmount } = render(<Toast message="完了しました" />);
    // 動いているタイマーの数
    expect(vi.getTimerCount()).toBe(1);

    unmount();

    expect(vi.getTimerCount()).toBe(0);
  });
});
