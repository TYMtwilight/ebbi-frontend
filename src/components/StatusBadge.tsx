// ノートの状態を「遅れ」「完了」で示すバッジ。表示だけで、押せない
import type { Badge } from "@/types/badge";

type StatusBadgeProps = {
  badge: Badge;
};

// "none"は何も表示しないので、対応表に入れない
const badges = {
  overdue: {
    label: "遅れ",
    color: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300",
  },
  completed: {
    label: "完了",
    color: "bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300",
  },
} satisfies Record<Exclude<Badge, "none">, { label: string; color: string }>;

export default function StatusBadge({ badge }: StatusBadgeProps) {
  if (badge === "none") return null;

  const { label, color } = badges[badge];

  return (
    <span
      className={`inline-block rounded-full px-2 py-0.5 text-xs font-bold whitespace-nowrap ${color}`}
    >
      {label}
    </span>
  );
}
