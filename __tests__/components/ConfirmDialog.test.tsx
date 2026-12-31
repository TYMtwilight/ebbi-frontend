import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import type { ComponentProps } from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import ConfirmDialog from "@/components/ConfirmDialog";

// jsdomにはshowModal()とclose()がないので、開閉の印（open）だけを変える代わりの関数を入れる
// 後ろの画面を操作できなくなることなど、ブラウザ本来の動きは確かめられない
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (
    this: HTMLDialogElement,
  ) {
    this.open = true;
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.open = false;
  });
});

afterEach(cleanup);

type Props = ComponentProps<typeof ConfirmDialog>;

// 確かめたいpropsだけを渡せるようにする
function createDialog(props: Partial<Props> = {}) {
  return (
    <ConfirmDialog
      isOpen
      message="リセットしますか？"
      cancelLabel="やめとく"
      confirmLabel="リセットする"
      onCancel={() => {}}
      onConfirm={() => {}}
      {...props}
    />
  );
}

function getDialog() {
  // 閉じているダイアログも探せるように、hiddenを付ける
  return screen.getByRole<HTMLDialogElement>("dialog", { hidden: true });
}

function getButton(name: string) {
  return screen.getByRole("button", { name });
}

// Escキーを押すと、ブラウザは keydown → cancel の順にイベントを起こす
// どちらも、ブラウザの動きが止められたら false、止められなければ true を返す
function sendEscapeKeyDown() {
  return fireEvent.keyDown(getDialog(), { key: "Escape" });
}

function sendCancelEvent() {
  return fireEvent(getDialog(), new Event("cancel", { cancelable: true }));
}

describe("ConfirmDialog", () => {
  it("isOpenがtrueになると開き、falseになると閉じる。閉じたあと、もう一度開ける", () => {
    const { rerender } = render(createDialog({ isOpen: false }));
    expect(getDialog().open).toBe(false);

    rerender(createDialog({ isOpen: true }));
    expect(getDialog().open).toBe(true);
    // open属性を付けるだけでは後ろを操作できてしまうので、showModal()で開いたことも確かめる
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);

    rerender(createDialog({ isOpen: false }));
    expect(getDialog().open).toBe(false);

    rerender(createDialog({ isOpen: true }));
    expect(getDialog().open).toBe(true);
  });

  it("開いたまま表示し直しても、開き直さない", () => {
    const { rerender } = render(createDialog());

    rerender(createDialog());

    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledTimes(1);
    expect(HTMLDialogElement.prototype.close).not.toHaveBeenCalled();
  });

  it("メッセージが、ダイアログの名前になる", () => {
    render(createDialog());

    expect(
      screen.getByRole("dialog", { name: "リセットしますか？" }),
    ).toBeTruthy();
  });

  it("開いたまま画面から外れると、閉じる処理が呼ばれる", () => {
    const { unmount } = render(createDialog());
    expect(HTMLDialogElement.prototype.close).not.toHaveBeenCalled();

    unmount();

    expect(HTMLDialogElement.prototype.close).toHaveBeenCalledTimes(1);
  });

  it("やめる側のボタンを押すと、onCancelだけが1回呼ばれる", () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    render(createDialog({ onCancel, onConfirm }));

    fireEvent.click(getButton("やめとく"));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("進める側のボタンを押すと、onConfirmだけが1回呼ばれる", async () => {
    const onCancel = vi.fn();
    const onConfirm = vi.fn();
    render(createDialog({ onCancel, onConfirm }));

    // すぐ終わる処理でも、元の表示に戻るのは少し後なので、actで待つ
    await act(async () => {
      fireEvent.click(getButton("リセットする"));
    });

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onCancel).not.toHaveBeenCalled();
  });

  it("Escキーを押すと、onCancelが1回呼ばれる。ブラウザが自動で閉じる動きは止める", () => {
    const onCancel = vi.fn();
    render(createDialog({ onCancel }));

    // keydownを止めるとcancelが起きず、Escキーでやめられなくなる
    expect(sendEscapeKeyDown()).toBe(true);
    expect(sendCancelEvent()).toBe(false);

    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  // 処理中はやめられず、終わったらまたやめられることを、成功と失敗の両方で確かめる
  // この文のエラーは、vitest.config.mtsで無視している。文を変えるときは、両方をそろえる
  it.each([
    ["成功", null],
    ["失敗", new Error("ダイアログのテスト用の失敗")],
  ])(
    "処理中は、やめる側のボタンとEscキーが効かず、%sしたあとはまた効く",
    async (_result, error) => {
      // resolve()かreject()を呼ぶまで終わらない処理を用意する
      const { promise, resolve, reject } = Promise.withResolvers<void>();
      const onCancel = vi.fn();
      render(createDialog({ onCancel, onConfirm: () => promise }));

      fireEvent.click(getButton("リセットする"));

      fireEvent.click(getButton("やめとく"));
      expect(sendEscapeKeyDown()).toBe(false);
      // Escキーのほかの方法でcancelが起きても、やめられない
      expect(sendCancelEvent()).toBe(false);
      expect(onCancel).not.toHaveBeenCalled();

      await act(async () => {
        if (error) reject(error);
        else resolve();
      });

      fireEvent.click(getButton("やめとく"));
      expect(onCancel).toHaveBeenCalledTimes(1);
      expect(sendEscapeKeyDown()).toBe(true);
      sendCancelEvent();
      expect(onCancel).toHaveBeenCalledTimes(2);
    },
  );
});
