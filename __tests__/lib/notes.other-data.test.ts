// ダミーデータを、このファイルの中だけ別のデータに差し替えてテストする。
// 本物のダミーデータでは起きない場合（0件、IDと配列の順番のずれ）を確かめるため。
// vi.mock はファイル全体に効くので、notes.test.ts とは分けている。
import { describe, it, expect, vi } from "vitest";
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
vi.mock(import("@/mocks/noteDetails"), () => ({
  NOTE_DETAILS: [
    { id: 20, html: "", reviewState: "due" },
    { id: 10, html: "", reviewState: "completed" },
  ] satisfies NoteDetail[],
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
