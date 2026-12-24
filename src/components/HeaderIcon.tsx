// ヘッダーで使うアイコン。色は周りの文字色に合わせる
import { Clock, Ellipsis, RotateCcw, type LucideIcon } from "lucide-react";

type HeaderIconProps = {
  name: "clock" | "menu" | "reset";
};

const icons = {
  clock: Clock,
  menu: Ellipsis,
  reset: RotateCcw,
} satisfies Record<HeaderIconProps["name"], LucideIcon>;

export default function HeaderIcon({ name }: HeaderIconProps) {
  const Icon = icons[name];

  return <Icon size={24} />;
}
