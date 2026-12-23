// 本物のダミーデータでテストする。
// 0件のとき、IDと配列の順番がずれているとき、データに不整合があるときは notes.other-data.test.ts で確かめる。
import { describe, it, expect } from "vitest";
import * as cheerio from "cheerio";
import {
  getTodayNotes,
  getNoteById,
  getReviewedNotesByDate,
  getReviewedDates,
  getNoteStatusById,
  getAllNotes,
} from "@/lib/notes";
import type { FileNode } from "@/types/fileNode";
import type { FolderNode } from "@/types/folderNode";

/** nodes の中から、名前が name のフォルダを取り出す。なければテストを失敗させる */
function findFolder(nodes: (FolderNode | FileNode)[], name: string) {
  const folder = nodes.find(
    (n): n is FolderNode => n.type === "folder" && n.name === name,
  );
  if (!folder) {
    throw new Error(`フォルダ ${name} が見つかりません`);
  }
  return folder;
}

describe("getTodayNotes", () => {
  it("今日の復習のノートを、それぞれのバッジ付きで返す", async () => {
    expect(await getTodayNotes()).toEqual([
      { id: 1, fileName: "eslint-vs-prettier-roles", badge: "overdue" },
      { id: 3, fileName: "functional-interface", badge: "completed" },
      { id: 5, fileName: "list-vs-iterable", badge: "none" },
      { id: 6, fileName: "01_rest-annotations", badge: "overdue" },
      { id: 8, fileName: "03_rest-controller-basic", badge: "none" },
    ]);
  });

  it("返した値を書き換えても、次に呼ぶと元の値を返す", async () => {
    const first = await getTodayNotes();
    first[0].badge = "none";
    const second = await getTodayNotes();
    expect(second[0].badge).toBe("overdue");
  });
});

describe("getNoteById", () => {
  it.each([
    [3, "completed"],
    [8, "due"],
    [11, "notDue"],
  ])(
    "存在するID %j で、そのIDのノート詳細（ボタンの状態 %j）を返す",
    async (id, reviewState) => {
      expect(await getNoteById(id)).toMatchObject({ id, reviewState });
    },
  );

  // 11 は本文に &lt;script を含むノート、10 は Prism のプラグインを3つ読むノート
  // 3つとも、元のHTMLに <a href> がある（3つ目の値は、そのリンクの文字）。
  // 1 はほかのノートへの相対リンクも含む
  it.each([
    [
      1,
      "<h1>ESLint と Prettier の役割分担</h1>",
      "prettier-plugin-tailwindcss",
    ],
    [
      10,
      "<h1>Day 01: テストコードの解剖図 ― Given / When / Then</h1>",
      "JUnit 5 User Guide: Writing Tests",
    ],
    [11, "<h1>iframeのsandbox属性</h1>", "MDN「iframe 要素」"],
  ])(
    "ID %j で、html にノートの本文と高さのスクリプトが入り、Prism以外の <script> とリンクはない",
    async (id, heading, linkText) => {
      const note = await getNoteById(id);
      expect(note).not.toBeNull();
      const $ = cheerio.load(note!.html);

      expect(note!.html).toContain(heading);
      // リンクは <span> になり、文字だけが残る（<link> の href は CSS などを読む場所で、リンクではないので除く）
      expect($("a, [href]:not(link)")).toHaveLength(0);
      expect(
        $("span")
          .toArray()
          .some((el) => $(el).text() === linkText),
      ).toBe(true);
      expect($("script:not([src])")).toHaveLength(0);
      // 最後が高さのスクリプトで、それより前はすべて Prism
      const srcs = $("script")
        .toArray()
        .map((el) => $(el).attr("src"));
      expect(srcs.at(-1)).toBe("/note-height.js");
      for (const src of srcs.slice(0, -1)) {
        expect(src).toMatch(
          /^https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/prism\//,
        );
      }
    },
  );

  it("存在しないID 999 で null を返す", async () => {
    expect(await getNoteById(999)).toBeNull();
  });

  it("返した値を書き換えても、次に呼ぶと元の値を返す", async () => {
    const first = await getNoteById(1);
    expect(first).not.toBeNull();
    first!.reviewState = "notDue";
    expect(await getNoteById(1)).toMatchObject({ reviewState: "due" });
  });
});

describe("getReviewedNotesByDate", () => {
  it("復習した日 2026-10-16 で、その日に復習したノートをAPIの応答の順番のまま返す", async () => {
    expect(await getReviewedNotesByDate("2026-10-16")).toEqual([
      { id: 7, fileName: "02_constructor-injection" },
      { id: 5, fileName: "list-vs-iterable" },
    ]);
  });

  it("復習していない日 2026-10-20 で null を返す", async () => {
    expect(await getReviewedNotesByDate("2026-10-20")).toBeNull();
  });

  it.each(["__proto__", "constructor", "toString", "hasOwnProperty"])(
    "オブジェクトがもともと持つ名前 %j で、例外にならずに null を返す",
    async (date) => {
      expect(await getReviewedNotesByDate(date)).toBeNull();
    },
  );

  it("返した値を書き換えても、次に呼ぶと元の値を返す", async () => {
    const first = await getReviewedNotesByDate("2026-10-19");
    expect(first).not.toBeNull();
    first![0].fileName = "dummy_file_name";
    expect(await getReviewedNotesByDate("2026-10-19")).toEqual([
      { id: 3, fileName: "functional-interface" },
    ]);
  });
});

describe("getReviewedDates", () => {
  it("復習した日付を、APIの応答の順番（新しい順）のまま返す", async () => {
    const dates = await getReviewedDates();
    // 下の並び順のチェックは、空の配列でも通ってしまう。
    // そのため、最新と最古の日付が入っていることも確かめる
    expect(dates[0]).toBe("2026-10-19");
    expect(dates.at(-1)).toBe("2026-08-19");
    // "YYYY-MM-DD" は文字列の順番と日付の順番が同じなので、sort で比べられる
    expect(dates).toEqual([...dates].sort().reverse());
  });

  it("返した値を書き換えても、次に呼ぶと元の値を返す", async () => {
    const first = await getReviewedDates();
    first[0] = "2026-12-31";
    const second = await getReviewedDates();
    expect(second[0]).toBe("2026-10-19");
  });
});

describe("getNoteStatusById", () => {
  it.each([
    [
      6,
      {
        id: 6,
        fileName: "01_rest-annotations",
        folder: "spring/controller",
        badge: "overdue",
        reviewedCount: 2,
        requiredCount: 5,
        remainingCount: 3,
        nextReviewDate: "2026-10-17",
        lastReviewedDate: "2026-10-10",
        overdueDays: 2,
      },
    ],
    [
      9,
      {
        id: 9,
        fileName: "01_jpa-entity-mapping",
        folder: "spring/data",
        badge: "none",
        reviewedCount: 1,
        requiredCount: 5,
        remainingCount: 4,
        nextReviewDate: "2026-10-21",
        lastReviewedDate: "2026-10-18",
        overdueDays: null,
      },
    ],
    [
      11,
      {
        id: 11,
        fileName: "iframe-sandbox-attribute",
        folder: "web/security",
        badge: "none",
        reviewedCount: 0,
        requiredCount: 5,
        remainingCount: 5,
        nextReviewDate: "2026-10-20",
        lastReviewedDate: null,
        overdueDays: null,
      },
    ],
  ])(
    "存在するID %j で、そのIDのノートの復習ステータスを返す",
    async (id, expected) => {
      expect(await getNoteStatusById(id)).toEqual(expected);
    },
  );

  it("存在しないID 999 で null を返す", async () => {
    expect(await getNoteStatusById(999)).toBeNull();
  });

  it("返した値を書き換えても、次に呼ぶと元の値を返す", async () => {
    const first = await getNoteStatusById(1);
    expect(first).not.toBeNull();
    first!.remainingCount = 999;
    expect(await getNoteStatusById(1)).toMatchObject({ remainingCount: 5 });
  });
});

describe("getAllNotes", () => {
  it("いちばん上のフォルダを返す", async () => {
    const tree = await getAllNotes();
    expect(tree).toMatchObject([
      { type: "folder", name: "frontend" },
      { type: "folder", name: "git" },
      { type: "folder", name: "java" },
      { type: "folder", name: "spring" },
      { type: "folder", name: "web" },
    ]);
  });

  it("入れ子のフォルダの中のノートも返す（spring → data → 01_jpa-entity-mapping）", async () => {
    const tree = await getAllNotes();
    expect(findFolder(tree, "spring")).toMatchObject({
      type: "folder",
      name: "spring",
      children: [
        { type: "folder", name: "controller" },
        {
          type: "folder",
          name: "data",
          children: [
            { type: "file", id: 9, fileName: "01_jpa-entity-mapping" },
          ],
        },
        { type: "folder", name: "test-reading" },
      ],
    });
  });

  it("返した値の入れ子の中を書き換えても、次に呼ぶと元の値を返す", async () => {
    const first = await getAllNotes();
    // 探すときに使う name ではなく、中身（children）を書き換える
    findFolder(findFolder(first, "spring").children, "data").children.length =
      0;
    const second = await getAllNotes();
    expect(
      findFolder(findFolder(second, "spring").children, "data").children,
    ).toEqual([{ type: "file", id: 9, fileName: "01_jpa-entity-mapping" }]);
  });
});
