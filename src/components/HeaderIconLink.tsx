// ヘッダーに置く、押すと別の画面へ移るアイコン。読み上げ用の名前は部品の中で決める
import Link from "next/link";
import HeaderIcon from "@/components/HeaderIcon";

type HeaderIconLinkProps = {
  name: "clock" | "menu";
  href: string;
};

const labels = {
  clock: "履歴",
  menu: "復習ステータス",
} satisfies Record<HeaderIconLinkProps["name"], string>;

export default function HeaderIconLink({ name, href }: HeaderIconLinkProps) {
  return (
    <Link
      href={href}
      aria-label={labels[name]}
      // -mr-2.5：押せる範囲の余白10pxを右の余白に重ね、絵をロゴとそろえる
      className="-mr-2.5 flex h-11 w-11 items-center justify-center"
    >
      <HeaderIcon name={name} />
    </Link>
  );
}
