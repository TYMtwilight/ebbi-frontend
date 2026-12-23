// public/note-height.js （ノートの高さを親に知らせるスクリプト）を、jsdomの上で動かして確かめる。
import { readFile } from "fs/promises";
import path from "path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("note-height.js", () => {
  // note-height.js が ResizeObserver に渡した関数（sendHeight）を入れておく。
  // テストから呼んで「大きさが変わった」ことにする
  let resizeCallback: () => void;
  // note-height.js が ResizeObserver で見張る相手を入れておく。<html> を見張っているかを確かめる
  let observedTarget: Element | undefined;
  // note-height.js が親に送った内容を確かめるため、postMessage を見張る
  let postMessage: ReturnType<typeof vi.spyOn>;

  beforeEach(async () => {
    // jsdom には ResizeObserver が無いので、渡されたコールバックと見張る相手を取っておくだけの偽物を置く
    observedTarget = undefined;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          resizeCallback = callback;
        }
        observe(target: Element) {
          observedTarget = target;
        }
      },
    );
    // jsdom では親がいないので parent は window 自身になる
    // 呼ばれた内容だけ確かめたいので、本当には送らない
    postMessage = vi.spyOn(window, "postMessage").mockImplementation(() => {});
    // jsdom は画面を描かないので高さがいつも0になる。決まった高さを返すようにする
    // 小数にしているのは、切り上げて送るかを確かめるため
    vi.spyOn(document.documentElement, "getBoundingClientRect").mockReturnValue(
      { height: 1234.2 } as DOMRect,
    );

    // note-height.js は export の無いファイルなので import できない。
    // ブラウザが <script src> でしているのと同じく、ファイルを読んでそのまま実行する
    const code = await readFile(
      path.join(process.cwd(), "public", "note-height.js"),
      "utf-8",
    );
    new Function(code)();
  });

  afterEach(() => {
    // note-height.js が登録した load を外す（resizeCallback は load に登録したのと同じ sendHeight）
    window.removeEventListener("load", resizeCallback);
    // 差し替えと見張りを元に戻し、ほかのテストに残らないようにする
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("load のとき、高さを整数に切り上げて親に送る", () => {
    window.dispatchEvent(new Event("load"));
    expect(postMessage).toHaveBeenCalledTimes(1);
    expect(postMessage).toHaveBeenCalledWith(
      { type: "ebbi:height", height: 1235 },
      "*",
    );
  });

  it("<html> の大きさが変わったとき、そのときの高さを測り直して送る", () => {
    expect(observedTarget).toBe(document.documentElement);
    // beforeEach の 1234.2 とは違う高さにして、そのときの高さを測り直して送るかを確かめる
    vi.mocked(document.documentElement.getBoundingClientRect).mockReturnValue({
      height: 500,
    } as DOMRect);
    resizeCallback();
    expect(postMessage).toHaveBeenCalledTimes(1);
    expect(postMessage).toHaveBeenCalledWith(
      { type: "ebbi:height", height: 500 },
      "*",
    );
  });
});
