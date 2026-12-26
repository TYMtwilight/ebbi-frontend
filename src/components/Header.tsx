// 画面上部のヘッダー。左にロゴ、右に画面ごとのアイコンを置く
import type { ReactNode } from "react";
import Logo from "@/components/Logo";

type HeaderProps = {
  children?: ReactNode;
};

export default function Header({ children }: HeaderProps) {
  return (
    <header className="flex h-14 w-full items-center justify-between px-4">
      <Logo size="small" />
      <div className="flex items-center">{children}</div>
    </header>
  );
}
