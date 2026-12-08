// アプリ名の文字で作るロゴ。ホームでは大きく、ヘッダーでは小さく表示する
type LogoProps = {
  size: "large" | "small";
};

export default function Logo({ size }: LogoProps) {
  const textSize = size === "large" ? "text-5xl" : "text-xl";

  return <span className={`font-bold ${textSize}`}>ebbi</span>;
}
