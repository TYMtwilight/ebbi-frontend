"use client";

// 「復習した！」で完了にしたノートを、全画面で共有する仕組み
// メモリ上だけに持つので、リロードすると空に戻る
import { createContext, useContext, useState, type ReactNode } from "react";

type CompletedNotes = {
  // ノートを完了にする
  completeNote: (id: number) => void;
  // このアプリを開いてから、そのノートを完了にしたか調べる
  // ダミーデータで初めから完了のノートは、falseになる
  isCompleted: (id: number) => boolean;
};

// Providerの外では、nullになる
const CompletedNotesContext = createContext<CompletedNotes | null>(null);

type CompletedNotesProviderProps = {
  children: ReactNode;
};

export function CompletedNotesProvider({
  children,
}: CompletedNotesProviderProps) {
  const [completedIds, setCompletedIds] = useState<ReadonlySet<number>>(
    new Set(),
  );

  function completeNote(id: number) {
    // Reactは、Setが別のものに替わったときだけ画面を描き直す
    // そのため、元のSetに足さず、新しいSetを作って入れ替える
    setCompletedIds((previousIds) => new Set([...previousIds, id]));
  }

  function isCompleted(id: number) {
    return completedIds.has(id);
  }

  return (
    <CompletedNotesContext.Provider value={{ completeNote, isCompleted }}>
      {children}
    </CompletedNotesContext.Provider>
  );
}

export function useCompletedNotes() {
  const completedNotes = useContext(CompletedNotesContext);
  if (completedNotes === null) {
    throw new Error(
      "useCompletedNotes()は、CompletedNotesProviderの中で使ってください",
    );
  }
  return completedNotes;
}
