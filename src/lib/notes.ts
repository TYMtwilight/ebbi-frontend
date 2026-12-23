// データ取得関数。今はダミーデータ（src/mocks/）を返す。ノートのHTMLだけは note-files/ から読む。
// 画面が値を書き換えてもダミーデータが変わらないよう、コピーを返す。

import { readFile } from "fs/promises";
import path from "path";
import { prepareNoteHtml } from "@/lib/noteHtml";
import { ALL_NOTES } from "@/mocks/allNotes";
import { NOTE_DETAILS } from "@/mocks/noteDetails";
import { NOTE_STATUSES } from "@/mocks/noteStatuses";
import { REVIEWED_DATES } from "@/mocks/reviewedDates";
import { REVIEWED_NOTES_BY_DATE } from "@/mocks/reviewedNotesByDate";
import { TODAY_NOTES } from "@/mocks/todayNotes";
import type { FileNode } from "@/types/fileNode";
import type { FolderNode } from "@/types/folderNode";
import type { NoteDetail } from "@/types/noteDetail";
import type { NoteStatus } from "@/types/noteStatus";
import type { ReviewedNote } from "@/types/reviewedNote";
import type { TodayNote } from "@/types/todayNote";

/** 今日の復習のノート一覧を返す。0件なら []。 */
export async function getTodayNotes(): Promise<TodayNote[]> {
  return structuredClone(TODAY_NOTES);
}

/**
 * ノート詳細（HTMLとボタンの状態）を返す。idのノートが存在しなければ null。
 * HTMLは note-files/ から読み、prepareNoteHtml で加工して入れる。
 * 次のときはエラーを投げる（ダミーデータの不整合のため）
 * - 復習ステータスがない
 * - 復習ステータスの folder と fileName が、note-files/ の外を指している
 * - HTMLファイルが見つからない
 */
export async function getNoteById(id: number): Promise<NoteDetail | null> {
  const note = NOTE_DETAILS.find((n) => n.id === id);
  if (!note) {
    return null;
  }
  const status = NOTE_STATUSES.find((s) => s.id === id);
  if (!status) {
    throw new Error(`ID ${id} のノートの復習ステータスがありません`);
  }
  const notesDir = path.join(process.cwd(), "note-files");
  const filePath = path.join(
    notesDir,
    status.folder,
    `${status.fileName}.html`,
  );
  // path.join は ../ を処理するので、folder や fileName に ../ が入っていると note-files/ の外を指せてしまう
  // 区切り文字（path.sep）まで付けて比べるのは、note-files-old のような別のフォルダを外と見なすため
  if (!filePath.startsWith(notesDir + path.sep)) {
    throw new Error(`ID ${id} のノートのファイルの場所が note-files/ の外です`);
  }
  const html = await readFile(filePath, "utf-8");
  return { ...structuredClone(note), html: prepareNoteHtml(html) };
}

/** 復習ステータスを返す。idのノートが存在しなければ null。 */
export async function getNoteStatusById(
  id: number,
): Promise<NoteStatus | null> {
  const status = NOTE_STATUSES.find((s) => s.id === id);
  return status ? structuredClone(status) : null;
}

/** フォルダとノートのツリーを返す。ノートが1件もなければ []。 */
export async function getAllNotes(): Promise<(FolderNode | FileNode)[]> {
  return structuredClone(ALL_NOTES);
}

/** 復習した日付の一覧を新しい順で返す。0件なら []。 */
export async function getReviewedDates(): Promise<string[]> {
  return structuredClone(REVIEWED_DATES);
}

/** その日に復習したノートの一覧を返す。その日に復習したノートがなければ null。 */
export async function getReviewedNotesByDate(
  date: string,
): Promise<ReviewedNote[] | null> {
  if (!Object.hasOwn(REVIEWED_NOTES_BY_DATE, date)) {
    return null;
  }
  const notes = REVIEWED_NOTES_BY_DATE[date];
  return notes ? structuredClone(notes) : null;
}
