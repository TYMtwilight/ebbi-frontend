// @ts-check
// ノートの高さを親（iframeを置いた画面）に知らせる。ノートのHTMLの body の末尾で読み込む。
(() => {
  const sendHeight = () => {
    // 小数のままだと親でiframeの高さが足りなくなることがあるので、切り上げて整数にする
    const height = Math.ceil(
      document.documentElement.getBoundingClientRect().height,
    );
    // 受け取るのはノート詳細画面（type と height の形を変えるときは、そちらも直す）
    // 送るのは高さだけで見られても困らないので、送り先のオリジンは "*" (指定しない)にしている
    parent.postMessage({ type: "ebbi:height", height }, "*");
  };
  // 高さは読み込んだ後も変わる（幅が変わって折り返しが変わる、フォントが読み込まれる、など）ので、
  // load のときに加えて、 <html> の大きさが変わるたびにも送り直す
  window.addEventListener("load", sendHeight);
  new ResizeObserver(sendHeight).observe(document.documentElement);
})();
