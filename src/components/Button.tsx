// 押すと処理を行うボタン。横幅は親の幅いっぱいに広がる
import { useRef, useState, type ReactNode } from "react";

type ButtonProps = {
  children: ReactNode;
  // Promiseを返すと、それが終わるまでは「送信中...」と表示し、押しても動かない
  // すぐ終わる処理や、終わったあとの2回押しは防げない
  // 失敗したときのエラー表示は、onClickに渡す関数の中に書く。Buttonはエラーを画面に出さない
  onClick: () => void | Promise<unknown>;
  // 「完了済み」のように、もう押せないときに使う。送信中は部品の中で扱うので、渡さなくてよい
  disabled?: boolean;
};

export default function Button({
  children,
  onClick,
  disabled = false,
}: ButtonProps) {
  // 2回押しを防ぐための印。stateは次の描画まで変わらないので、すぐ変わるrefで持つ
  const isRunningRef = useRef(false);
  // 送信中の見た目に変えるための印
  const [isRunning, setIsRunning] = useState(false);

  // 処理の途中でdisabledになったら、「送信中...」ではなくchildrenを見せる
  const isSending = isRunning && !disabled;

  // 前の処理が終わるまでは、押しても何もしない
  async function handleClick() {
    if (isRunningRef.current) return;

    isRunningRef.current = true;
    setIsRunning(true);
    try {
      await onClick();
    } finally {
      isRunningRef.current = false;
      setIsRunning(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      // border-transparent：背景色が消えるハイコントラスト表示でだけ、枠が見える
      // enabled:active：押せないときは、押しても色を変えない
      className={`min-h-11 w-full rounded-lg border border-transparent px-6 py-2 font-bold text-white transition-[background-color] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700 enabled:active:bg-amber-800 disabled:border-green-700 disabled:bg-transparent disabled:text-green-700 dark:disabled:border-green-500 dark:disabled:text-green-500 ${isSending ? "bg-amber-800" : "bg-amber-600"}`}
    >
      {isSending ? "送信中..." : children}
    </button>
  );
}
