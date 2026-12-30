"use client";

// 確認メッセージと、やめる・進めるの2つのボタンを出すダイアログ
// 開閉の状態は使う側が持つ。onCancelとonConfirmの中で、isOpenをfalseにして閉じる
import { useEffect, useId, useRef, useState } from "react";
import Button from "@/components/Button";

type ConfirmDialogProps = {
  isOpen: boolean;
  // 改行したいところに\nを入れる
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  // やめる側のボタンか、Escキーを押したときに呼ぶ。必ずisOpenをfalseにする
  // trueのままだと、Escを続けて押したときにブラウザが閉じて、開き直せなくなることがある
  onCancel: () => void;
  // Promiseを返すと、それが終わるまでは進める側のボタンが「送信中...」になり、やめられない
  onConfirm: () => void | Promise<unknown>;
};

export default function ConfirmDialog({
  isOpen,
  message,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const messageId = useId();
  // onConfirmの処理中かどうか
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!isOpen || !dialog) return;

    // open属性ではなくshowModal()で開くと、後ろの画面を操作できなくなる
    dialog.showModal();
    // isOpenがfalseになったときと、画面から外れたときに閉じる
    return () => dialog.close();
  }, [isOpen]);

  async function handleConfirm() {
    setIsConfirming(true);
    try {
      await onConfirm();
    } finally {
      setIsConfirming(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={messageId}
      onKeyDown={(event) => {
        // 処理中にEscを続けて押すと、onCancelのpreventDefaultだけでは閉じてしまう
        if (isConfirming && event.key === "Escape") event.preventDefault();
      }}
      onCancel={(event) => {
        // ブラウザが閉じるのをできるだけ止め、使う側がisOpenをfalseにしたときに閉じる
        event.preventDefault();
        if (!isConfirming) onCancel();
      }}
      // m-auto：Tailwindが消した余白を戻し、画面の中央に置く
      className="bg-background text-foreground m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg border border-gray-300 p-6 backdrop:bg-black/50 dark:border-gray-700"
    >
      <p id={messageId} className="wrap-anywhere whitespace-pre-line">
        {message}
      </p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {/* 開いたときは、最初のボタンが選ばれる。やめる側を先に置く */}
        <button
          type="button"
          onClick={onCancel}
          disabled={isConfirming}
          className="min-h-11 w-full rounded-lg border border-gray-500 px-6 py-2 font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 enabled:active:bg-gray-200 disabled:opacity-50 dark:border-gray-400 dark:enabled:active:bg-gray-800"
        >
          {cancelLabel}
        </button>
        <Button onClick={handleConfirm}>{confirmLabel}</Button>
      </div>
    </dialog>
  );
}
