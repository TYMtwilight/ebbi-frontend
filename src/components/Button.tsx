// 押すと処理を行うボタン。横幅は親の幅いっぱいに広がる
import { useRef, type ReactNode } from "react";

type ButtonProps = {
  children: ReactNode;
  // 通信などの時間がかかる処理は、Promiseを返すと2回押しを防げる
  // 失敗したときの表示は、この処理の中で行う（ボタンは何も表示しない）
  onClick: () => void | Promise<unknown>;
  // 送信中に使う。見た目は通常と同じなので、childrenの文字を「送信中...」などに変える
  disabled?: boolean;
};

export default function Button({
  children,
  onClick,
  disabled = false,
}: ButtonProps) {
  const isRunning = useRef(false);

  // 前の処理が終わるまでは、押しても何もしない
  async function handleClick() {
    if (isRunning.current) return;

    isRunning.current = true;
    try {
      await onClick();
    } finally {
      isRunning.current = false;
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      // border-transparent：背景色が消えるハイコントラスト表示でだけ、枠が見える
      // enabled:active：押せないときは、押しても色を変えない
      className="min-h-11 w-full rounded-lg border border-transparent bg-amber-600 px-6 py-2 font-bold text-white transition-[background-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 enabled:active:bg-amber-800"
    >
      {children}
    </button>
  );
}
