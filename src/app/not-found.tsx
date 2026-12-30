// S-09 ページが見つかりません。存在しないURLを開いたときと、画面がnotFound()を呼んだときに表示する
import Header from "@/components/Header";

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="max-w-page mx-auto w-full px-4">
        <h1 className="mt-6 text-xl font-bold">ページが見つかりません。</h1>
      </main>
    </>
  );
}
