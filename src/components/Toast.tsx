"use client";

// 画面の下に短いメッセージを出すトースト。表示されてから5秒たつと、自動で消える
// 読み上げソフトに伝わるよう、使う側は最初からmessage=""で置いておき、出したいときに文字を入れる
import { useEffect, useState } from "react";

// 表示しておく時間（ミリ秒）
const VISIBLE_DURATION_MS = 5000;

type ToastProps = {
  // 空文字のあいだは、何も表示しない。最後に消した文字と同じ文字を渡しても、表示しない
  // もう一度出すときは、messageを空に戻すのと同時にkeyを変え、そのあとで文字を入れる
  message: string;
};

export default function Toast({ message }: ToastProps) {
  // 5秒たって消したメッセージ
  const [closedMessage, setClosedMessage] = useState("");
  const isVisible = message !== "" && message !== closedMessage;

  useEffect(() => {
    if (!message) return;

    const timerId = setTimeout(
      () => setClosedMessage(message),
      VISIBLE_DURATION_MS,
    );
    // 途中で画面から外れたときは、タイマーを止める
    return () => clearTimeout(timerId);
  }, [message]);

  return (
    <div
      // 中の文字が変わると読み上げられる。そのため、枠は空のときも消さない
      role="status"
      // pointer-events-none：トーストの下に重なったノートを押せるようにする
      className="max-w-page pointer-events-none fixed inset-x-0 bottom-4 z-50 mx-auto px-4"
    >
      {isVisible && (
        <p
          // ノートと見分けるため、白背景では影、黒背景では光彩を付ける（黒背景では影が見えない）
          className="rounded-lg border border-amber-300 bg-amber-100 px-4 py-3 text-center font-bold text-amber-900 shadow-lg shadow-black/40 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-300 dark:shadow-[0_0_20px] dark:shadow-amber-500/60"
        >
          {message}
        </p>
      )}
    </div>
  );
}
