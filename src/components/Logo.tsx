// マークとアプリ名の文字を並べたロゴ。ホームでは大きく、ヘッダーでは小さく表示する
import Image from "next/image";

type LogoProps = {
  size: "large" | "small";
};

export default function Logo({ size }: LogoProps) {
  const isLarge = size === "large";
  const markSize = isLarge ? 128 : 32;

  return (
    <span
      className={`flex items-center gap-2 font-bold ${isLarge ? "flex-col text-5xl" : "text-xl"}`}
    >
      <Image
        src="/logo-mark.svg"
        // 隣に「ebbi」の文字があり、二重に読まれるのを防ぐため空にする
        alt=""
        width={markSize}
        height={markSize}
        // ロゴは画面の一番上に出るため、遅延読み込みにしない
        loading="eager"
        className="shrink-0"
      />
      ebbi
    </span>
  );
}
