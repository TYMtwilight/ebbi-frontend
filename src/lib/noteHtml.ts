// ノートのHTMLを、画面のiframeで表示できる形に加工する。サーバー側でだけ使う。
import * as cheerio from "cheerio";

/** Prism のファイルを配っているサーバー（cdnjs）。ここと完全に一致するものだけ許す */
const PRISM_ORIGIN = "https://cdnjs.cloudflare.com";

/**
 * そのサーバーの中で、読み込んでよい Prism のファイル。ノートが使っている3つだけを許す。
 * フォルダごと許すと、外のスクリプトを読み込むプラグイン（jsonp-highlight など）も使えてしまうため
 */
const PRISM_PATHS = new Set([
  "/ajax/libs/prism/1.29.0/components/prism-core.min.js",
  "/ajax/libs/prism/1.29.0/plugins/autoloader/prism-autoloader.min.js",
  "/ajax/libs/prism/1.29.0/plugins/line-numbers/prism-line-numbers.min.js",
]);

/**
 * どのタグからも消す属性。Prism の autoloader が、この値をもとにスクリプトを読み込むため
 * - data-dependencies：値がそのままファイル名になる。`../` を混ぜると、cdnjs のほかのライブラリを読み込める
 * - data-autoloader-path：言語ファイルを読み込む場所。別のサーバーを指定できる
 */
const REMOVED_ATTRIBUTES = new Set([
  "data-dependencies",
  "data-autoloader-path",
]);

/**
 * name 属性を消すタグ。<img name="currentScript"> のように書くと、Prism の autoloader が
 * その img を自分の <script> と思い込み、img の src のサーバーからスクリプトを読み込んでしまう。
 * Prism 1.30.0 で直った不具合（CVE-2024-53382）だが、ノートは 1.29.0 を使っているので防ぐ
 */
const NAME_REMOVED_TAGS = new Set(["img", "form"]);

/**
 * href を消すタグ（リンク）。クリックすると iframe の中が別のページに切り替わり、ノートが見えなくなるため。
 * 中の文字は消さない（HTML の <a> は、タグを LINK_REPLACEMENT_TAG に変える）。
 * SVG の <a> の xlink:href も、cheerio では名前が href の属性になるので、一緒に消える
 */
const LINK_TAGS = new Set(["a", "area"]);

/**
 * HTML の <a> は、href を消したうえで <span> に変える。
 * ノートの CSS は a { color } や a:hover { 下線 } でリンクの見た目を付けているので、
 * <a> のままだと、押せそうに見えるのに押しても何も起きない
 */
const LINK_REPLACEMENT_TAG = "span";

/**
 * ノートの高さを、iframe を置いたノート詳細画面に知らせるスクリプトのURL。
 * ファイルは public/note-height.js（public/ の中身は / から読み込める）
 */
const NOTE_HEIGHT_SRC = "/note-height.js";

/**
 * URLを値に持つ属性。値が javascript: のURLなら、属性ごと消す。
 * javascript: のURLは、クリックや送信をするとスクリプトとして動くため
 */
const URL_ATTRIBUTES = new Set([
  "href",
  "src",
  "action",
  "formaction",
  "xlink:href",
  "data",
]);

/**
 * タグごと消すもの。どれも <script> を探すだけでは防げない方法で、スクリプトを動かしたり、
 * 別のページを開いたりできる
 * - base：相対URLの起点を変えられる。足している /note-height.js を、別のサーバーから読ませられてしまう
 * - iframe / frame / object / embed：中に別のページを開ける。srcdoc や data: のURLで、スクリプトも書ける
 * - set / animate など（SVG のアニメーション）：表示した後で、href などを javascript: に書き換えられる
 */
const REMOVED_TAGS = new Set([
  "base",
  "iframe",
  "frame",
  "object",
  "embed",
  "set",
  "animate",
  "animatemotion",
  "animatetransform",
]);

/**
 * ふつうの <script> か、<svg> の中の <script> かを見分けるのに使う文字列。
 * 値は HTML の決まりで決められた名前で、URLの形をしているが、どこにも通信しない
 */
const HTML_NAMESPACE = "http://www.w3.org/1999/xhtml";

/**
 * src が、読み込んでよい Prism のファイル（PRISM_PATHS）を指しているかどうか。
 * new URL() で ../ を処理してから比べるので、`prism/…/../../../jquery/x.js` のような書き方は通さない。
 * origin は完全一致で比べるので、`cdnjs.cloudflare.com.example.com` のような似た名前のサーバーも通さない。
 * http のURL、相対パス、URLとして読めないものも false にする
 */
function isPrismSrc(src: string | undefined): boolean {
  if (!src) return false;
  try {
    const url = new URL(src);
    return url.origin === PRISM_ORIGIN && PRISM_PATHS.has(url.pathname);
  } catch {
    return false;
  }
}

/**
 * 値が javascript: のURLかどうか。
 * ブラウザは空白・改行などの見えない文字を飛ばし、大文字と小文字も区別しないので、
 * 見えない文字を消して小文字にしてから比べる（`java\tscript:` や `JavaScript:` も見つける）。
 * ブラウザより多めに消しているが、間違えても属性が消えるだけなので、安全な側に倒している
 */
function isJavaScriptUrl(value: string): boolean {
  return value
    .replace(/[\u0000-\u0020]/g, "")
    .toLowerCase()
    .startsWith("javascript:");
}

/**
 * ノートのHTMLを、ノート詳細画面の iframe で安全に表示できる形に直して返す。
 * - `<script>` は、HTML の `<script>` で src が Prism のもの（コードに色を付けるため）だけ残し、ほかは消す。
 *   残す `<script>` も、src 以外の属性は消す
 * - Prism がスクリプトを読み込むのに使う属性（REMOVED_ATTRIBUTES）と、img と form の name を消す
 * - REMOVED_TAGS のタグと、ページを切り替える `<meta http-equiv="refresh">` を消す
 * - onclick などの on〜 属性を消す
 * - `<a>` と `<area>` の href を消す。HTML の `<a>` は `<span>` に変える（リンクの文字は残す）
 * - 値が javascript: のURLになっている属性（src など）を、属性ごと消す
 * - body の末尾に、ノートの高さを詳細画面に知らせる `<script src>` を1つ足す
 */
export function prepareNoteHtml(html: string): string {
  const $ = cheerio.load(html);

  $("script").each((_, el) => {
    // 残すのは「HTML の <script> で、src が Prism のもの」だけ。ほかは消す。
    // <svg> の中の <script> は src ではなく href から読み込むので、
    // src が Prism でも href に別のURLを書けば、そちらが動いてしまう。だから src を調べる前に消す
    const isHtmlScript = el.namespace === HTML_NAMESPACE;
    if (!isHtmlScript || !isPrismSrc($(el).attr("src"))) {
      $(el).remove();
      return;
    }
    // 残す <script> は src だけにする。Prism は自分の <script> の属性を読んで動きを変えるため
    for (const name of Object.keys(el.attribs)) {
      if (name !== "src") $(el).removeAttr(name);
    }
  });

  $("*").each((_, el) => {
    // 属性を持つタグだけに絞る。type === "tag" だと <script> と <style> が外れるので、attribs で調べる
    if (!("attribs" in el)) return;
    // SVG のタグ名は animateMotion のように大文字が混ざるので、小文字にしてから比べる
    const tagName = el.name.toLowerCase();
    // http-equiv の値は大文字でも効くので、小文字にしてから比べる（前後の空白も、念のため取っておく）
    const isRefresh =
      tagName === "meta" &&
      $(el).attr("http-equiv")?.trim().toLowerCase() === "refresh";
    if (REMOVED_TAGS.has(tagName) || isRefresh) {
      $(el).remove();
      return;
    }
    for (const name of Object.keys(el.attribs)) {
      // 属性名は大文字でも書ける（onClick など）ので、小文字にしてから比べる
      const lower = name.toLowerCase();
      if (
        lower.startsWith("on") ||
        REMOVED_ATTRIBUTES.has(lower) ||
        (lower === "name" && NAME_REMOVED_TAGS.has(tagName)) ||
        (lower === "href" && LINK_TAGS.has(tagName)) ||
        (URL_ATTRIBUTES.has(lower) && isJavaScriptUrl(el.attribs[name]))
      ) {
        $(el).removeAttr(name);
      }
    }
    // SVG の <a> は <span> にすると表示が崩れるので、HTML の <a> だけを変える
    if (tagName === "a" && el.namespace === HTML_NAMESPACE) {
      el.name = LINK_REPLACEMENT_TAG;
    }
  });

  $("body").append($("<script>").attr("src", NOTE_HEIGHT_SRC));

  return $.html();
}
