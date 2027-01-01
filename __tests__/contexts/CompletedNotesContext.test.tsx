import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
} from "@testing-library/react";
import {
  CompletedNotesProvider,
  useCompletedNotes,
} from "@/contexts/CompletedNotesContext";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

// 押すと、idsのノートを順に完了にするボタン
function CompleteButton({ name, ids }: { name: string; ids: string[] }) {
  const { completeNote } = useCompletedNotes();
  return <button onClick={() => ids.forEach(completeNote)}>{name}</button>;
}

// ノートが完了かどうかを表示する。ボタンとは別の部品
function NoteState({ id }: { id: string }) {
  const { isCompleted } = useCompletedNotes();
  return <p data-testid={id}>{isCompleted(id) ? "完了" : "未完了"}</p>;
}

function renderNotes() {
  render(
    <CompletedNotesProvider>
      <CompleteButton name="aを完了" ids={["a"]} />
      <CompleteButton name="bを完了" ids={["b"]} />
      <CompleteButton name="aとbを続けて完了" ids={["a", "b"]} />
      <NoteState id="a" />
      <NoteState id="b" />
      <NoteState id="c" />
    </CompletedNotesProvider>,
  );
}

function click(name: string) {
  fireEvent.click(screen.getByRole("button", { name }));
}

// a、b、cの表示を、順に並べて返す
function getStates() {
  return ["a", "b", "c"].map((id) => screen.getByTestId(id).textContent);
}

describe("CompletedNotesContext", () => {
  it("最初は、どのノートも完了していない", () => {
    renderNotes();

    expect(getStates()).toEqual(["未完了", "未完了", "未完了"]);
  });

  it("完了にすると、別の部品の表示にも反映され、そのノートだけが完了になる", () => {
    renderNotes();

    click("bを完了");

    expect(getStates()).toEqual(["未完了", "完了", "未完了"]);
  });

  it("1件を完了にしたあと、もう1件を完了にしても、1件目は完了のまま", () => {
    renderNotes();

    click("aを完了");
    click("bを完了");

    expect(getStates()).toEqual(["完了", "完了", "未完了"]);
  });

  it("画面に反映される前に2件を続けて完了にしても、両方が残る", () => {
    renderNotes();

    click("aとbを続けて完了");

    expect(getStates()).toEqual(["完了", "完了", "未完了"]);
  });

  it("同じノートを2回完了にしても、変わらない", () => {
    renderNotes();

    click("aを完了");
    click("aを完了");

    expect(getStates()).toEqual(["完了", "未完了", "未完了"]);
  });

  it("Providerの外で使うと、エラーになる", () => {
    // Reactがエラーの内容をコンソールにも出すので、テストの結果が読みにくくならないよう止める
    vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => renderHook(() => useCompletedNotes())).toThrow(
      "useCompletedNotes()は、CompletedNotesProviderの中で使ってください",
    );
  });
});
