import type { NoteDetail } from "@/types/noteDetail";

// ノート詳細の API の応答データ。ただし html は入れていない。
// html は getNoteById が note-files/ から読んで入れる（ファイルの場所は復習ステータスの folder と fileName）。
// 本物の API が html を返すかどうかは未定。来期に API へ切り替えるときは、どちらかに合わせて getNoteById を直す
// - API が html を返す：API の html を prepareNoteHtml に通す。note-files/ からは読まない
// - API が html を返さない：今と同じく、フロントエンド側でファイルを読む
const NOTE_DETAILS: Omit<NoteDetail, "html">[] = [
  {
    id: 1,
    reviewState: "due",
  },
  {
    id: 2,
    reviewState: "notDue",
  },
  {
    id: 3,
    reviewState: "completed",
  },
  {
    id: 4,
    reviewState: "notDue",
  },
  {
    id: 5,
    reviewState: "due",
  },
  {
    id: 6,
    reviewState: "due",
  },
  {
    id: 7,
    reviewState: "notDue",
  },
  {
    id: 8,
    reviewState: "due",
  },
  {
    id: 9,
    reviewState: "notDue",
  },
  {
    id: 10,
    reviewState: "notDue",
  },
  {
    id: 11,
    reviewState: "notDue",
  },
];

export { NOTE_DETAILS };
