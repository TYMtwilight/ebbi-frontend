// ダミーデータを、このファイルの中だけ別のデータに差し替えてテストする。
// 本物のダミーデータでは起きない場合（0件、IDと配列の順番のずれ、データの不整合）を確かめるため。
// vi.mock はファイル全体に効くので、notes.test.ts とは分けている。
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFile } from "fs/promises";
import {
  getTodayNotes,
  getAllNotes,
  getReviewedDates,
  getNoteById,
  getNoteStatusById,
} from "@/lib/notes";
import type { NoteDetail } from "@/types/noteDetail";
import type { NoteStatus } from "@/types/noteStatus";

// import(...) で渡すと、差し替えるデータが本物のデータと同じ型かを型チェックで確かめられる
// （"due" などが string と見なされないよう、データには satisfies も付ける）

// 一覧は0件にする
vi.mock(import("@/mocks/todayNotes"), () => ({ TODAY_NOTES: [] }));
vi.mock(import("@/mocks/allNotes"), () => ({ ALL_NOTES: [] }));
vi.mock(import("@/mocks/reviewedDates"), () => ({ REVIEWED_DATES: [] }));

// IDと配列の順番がずれたデータにする（id 10 が2番目）
// id 20 は「1番目にある、別のノート」として置いているだけで、中身は確かめない
// id 30〜34 は、getNoteById がエラーを投げるデータの不整合を確かめるためのノート
// - 30：復習ステータスがない
// - 31：復習ステータスの folder が note-files/ の外を指している
// - 32：HTMLファイルが見つからない
// - 33：復習ステータスの folder が、名前が note-files で始まる別のフォルダ（note-files-old）を指している
// - 34：復習ステータスの fileName が note-files/ の外を指している
vi.mock(import("@/mocks/noteDetails"), () => ({
  NOTE_DETAILS: [
    { id: 20, reviewState: "due" },
    { id: 10, reviewState: "completed" },
    { id: 30, reviewState: "due" },
    { id: 31, reviewState: "due" },
    { id: 32, reviewState: "due" },
    { id: 33, reviewState: "due" },
    { id: 34, reviewState: "due" },
  ] satisfies Omit<NoteDetail, "html">[],
}));
// 差し替えたデータのノートHTMLは実在しないので、ファイルの読み込みも差し替える。
// ファイル名が missing のときだけ、ファイルが見つからないときと同じエラーを投げる
// （readFile は型の候補が多く import(...) では型が合わないため、名前の文字列で渡す）
vi.mock("fs/promises", () => ({
  readFile: vi.fn(async (filePath: string) => {
    if (filePath.endsWith("missing.html")) {
      throw Object.assign(new Error(`ENOENT: ${filePath}`), {
        code: "ENOENT",
      });
    }
    return "<!DOCTYPE html><html><body></body></html>";
  }),
}));
vi.mock(import("@/mocks/noteStatuses"), () => ({
  NOTE_STATUSES: [
    {
      id: 20,
      fileName: "note-20",
      folder: "a",
      badge: "overdue",
      reviewedCount: 0,
      requiredCount: 5,
      remainingCount: 5,
      nextReviewDate: "2026-10-14",
      lastReviewedDate: null,
      overdueDays: 5,
    },
    {
      id: 10,
      fileName: "note-10",
      folder: "b",
      badge: "none",
      reviewedCount: 5,
      requiredCount: 5,
      remainingCount: 0,
      nextReviewDate: null,
      lastReviewedDate: "2026-10-12",
      overdueDays: null,
    },
    // id 30 の復習ステータスは、わざと置かない
    {
      id: 31,
      fileName: "passwd",
      folder: "../../etc",
      badge: "none",
      reviewedCount: 0,
      requiredCount: 5,
      remainingCount: 5,
      nextReviewDate: null,
      lastReviewedDate: null,
      overdueDays: null,
    },
    {
      id: 32,
      fileName: "missing",
      folder: "a",
      badge: "none",
      reviewedCount: 0,
      requiredCount: 5,
      remainingCount: 5,
      nextReviewDate: null,
      lastReviewedDate: null,
      overdueDays: null,
    },
    {
      id: 33,
      fileName: "note-33",
      folder: "../note-files-old",
      badge: "none",
      reviewedCount: 0,
      requiredCount: 5,
      remainingCount: 5,
      nextReviewDate: null,
      lastReviewedDate: null,
      overdueDays: null,
    },
    {
      id: 34,
      fileName: "../../../etc/passwd",
      folder: "a",
      badge: "none",
      reviewedCount: 0,
      requiredCount: 5,
      remainingCount: 5,
      nextReviewDate: null,
      lastReviewedDate: null,
      overdueDays: null,
    },
  ] satisfies NoteStatus[],
}));

describe("ノートが0件のとき", () => {
  it("getTodayNotes は [] を返す", async () => {
    expect(await getTodayNotes()).toEqual([]);
  });

  it("getAllNotes は [] を返す", async () => {
    expect(await getAllNotes()).toEqual([]);
  });

  it("getReviewedDates は [] を返す", async () => {
    expect(await getReviewedDates()).toEqual([]);
  });
});

describe("IDと配列の順番がずれているとき", () => {
  it("getNoteById(10) は、2番目にある id 10 のノート詳細を返す", async () => {
    expect(await getNoteById(10)).toMatchObject({
      id: 10,
      reviewState: "completed",
    });
  });

  it("getNoteById(2) は、2番目のノートではなく null を返す", async () => {
    expect(await getNoteById(2)).toBeNull();
  });

  it("getNoteStatusById(10) は、2番目にある id 10 の復習ステータスを返す", async () => {
    expect(await getNoteStatusById(10)).toMatchObject({
      id: 10,
      fileName: "note-10",
    });
  });

  it("getNoteStatusById(2) は、2番目のノートではなく null を返す", async () => {
    expect(await getNoteStatusById(2)).toBeNull();
  });
});

describe("getNoteById で、ダミーデータに不整合があるとき", () => {
  // readFile の呼ばれた記録はテストをまたいでたまるので、テストごとに消す
  beforeEach(() => {
    vi.mocked(readFile).mockClear();
  });

  it("復習ステータスがないノートは、エラーを投げる", async () => {
    await expect(getNoteById(30)).rejects.toThrow(
      "ID 30 のノートの復習ステータスがありません",
    );
  });

  it.each([
    [31, "folder"],
    [34, "fileName"],
  ])(
    "ID %j（%s が note-files/ の外を指すノート）は、ファイルを読まずにエラーを投げる",
    async (id) => {
      await expect(getNoteById(id)).rejects.toThrow(
        `ID ${id} のノートのファイルの場所が note-files/ の外です`,
      );
      expect(readFile).not.toHaveBeenCalled();
    },
  );

  // 場所の文字列は note-files で始まるので、区切り文字まで見ないと見逃してしまう
  it("folder が、名前が note-files で始まる別のフォルダを指すノートは、エラーを投げる", async () => {
    await expect(getNoteById(33)).rejects.toThrow(
      "ID 33 のノートのファイルの場所が note-files/ の外です",
    );
  });

  it("HTMLファイルが見つからないノートは、エラーを投げる", async () => {
    await expect(getNoteById(32)).rejects.toMatchObject({ code: "ENOENT" });
  });
});
