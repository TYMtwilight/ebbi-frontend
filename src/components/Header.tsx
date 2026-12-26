// 画面上部のヘッダー。左に押すとホームへ移るロゴ、右に画面ごとのアイコンを置く
import Link from "next/link";
import type { ReactNode } from "react";
import Logo from "@/components/Logo";

type HeaderProps = {
  children?: ReactNode;
};

export default function Header({ children }: HeaderProps) {
  return (
    <header className="max-w-page mx-auto flex h-14 w-full items-center justify-between px-4">
      <Link
        href="/"
        aria-label="ebbi ホーム"
        // -mx-2 px-2：ロゴの位置を変えずに、押せる範囲を左右へ8pxずつ広げる
        className="-mx-2 flex h-11 items-center px-2"
      >
        <Logo size="small" />
      </Link>
      <div className="flex items-center">{children}</div>
    </header>
  );
}
