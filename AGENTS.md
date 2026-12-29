<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## プロジェクト概要

Ebbi：tech-notesのHTMLノートを、忘却曲線に沿って復習するアプリのフロントエンド（モック版）。
データはダミー、状態はメモリ上のみ（リロードで元に戻る）。「今日」は2026/10/19に固定。

## フォルダ構成

```
src/
  app/         画面（URLと対応。例：app/notes/[id]/page.tsx）
  components/  部品（ボタン、バッジ、トースト、ダイアログ、ヘッダー）
  contexts/    完了状態の共有（React Context）。まだない。38-02で作る
  lib/         データ取得関数（notes.ts に1ファイルでまとめる）、日付の関数（date.ts）
  mocks/       ダミーデータ（6つのAPIの応答データ）。来期は削除する
  types/       型（データの形）。1ファイルに型1つ、ファイル名＝型名
note-files/    ノートHTML。tech-notesと同じフォルダ構成。中身は直さない
public/        ロゴと、ノートの高さを知らせるスクリプト（note-height.js）
__tests__/     Vitestのテスト（src/ と同じ構成）
e2e/           Playwrightのテスト
```

- 画面はデータ取得関数（lib/notes.ts）だけを呼ぶ。mocks/ を画面や部品から直接読まない
- 画面は受け取ったデータをそのまま表示する。絞り込みや計算はしない
- src/ 内のimportは「@/」から書く（例：`@/lib/date`）。相対パス（../）は使わない

## 作るときのルール

- 指示にない機能は作らない。必要だと思ったら、提案として報告する
- 各画面の `<main>` には `mx-auto w-full max-w-page px-4` を付ける。`Header` は `<main>` の前に置く（ホームには置かない）
- データ取得関数が `null` を返したら `notFound()` を呼ぶ。`[]` は0件のメッセージを出す
- `next` と `eslint-config-next` のバージョンは、同じ番号で固定する（`^` を付けない）

## ノートの表示

- ノートのHTMLは、必ず `prepareNoteHtml()`（`src/lib/noteHtml.ts`）を通してから表示する
- `note-files/` を `public/` の下に置かない（加工していないHTMLを、URLで直接開けてしまうため）
- iframeの `sandbox` は `allow-scripts` だけにする。`allow-same-origin` は付けない（両方付けると、中のスクリプトがsandboxを外せるため）
- このリポジトリは公開されている。機密や業務のコードを入れない

## 確認コマンド

- `npx tsc --noEmit`、`npm run lint`、`npm run format:check`、`npx vitest run`
- 画面を変えたときは、マージの前に `npx playwright test` も通す
- 幅360・440・1000・1280pxと、白背景・黒背景の両方で崩れないことを確かめる

## Issue

- Issueを作るのは、コードの変更がある作業だけ
- タイトルは `【Type】【WBS作業ID】作業名`（例：`【Task】【36-01】ダミーノート1件をsrcdocで表示する試作を作る`）
- Typeは作業の種類で選ぶ
  - Feature：機能を作る
  - Task：実装以外の作業（例：試作などの調査）
  - Bug：不具合を直す
- Labelは、WBSのかたまり名を1つ付ける：データ準備／テスト準備／部品と仕組み／画面／仕上げ／調査
- PRの本文に `Closes #Issue番号` と書く
- WBSにない作業は、作業IDを `―` にする（例：`【Bug】【―】Next.jsを16.5.0以上に上げる`）

## ブランチ

- ブランチ名は `Issue番号-{Type}WBS作業ID-作業名` とする（例：`8-task36-01-ダミーノート1件をsrcdocで表示する試作を作る`）
  - `{Type}` には、IssueのTypeを小文字で入れる（`feature`／`task`／`bug`）
- Issue番号は、そのブランチで対応するIssueの番号（例：#6 なら 6）
- WBSにない作業は、作業IDを省く（例：`11-bug-Next.jsを16.5.0以上に上げる`）
- mainに直接pushしない（mainに入ると、すぐ公開されるため）
- PRは通常のマージ（Create a merge commit）にする

## コミットメッセージ

- 1行目：日本語で何をしたかを40字以内
- 空行を1行入れる
- 本文：変更項目を箇条書き。1項目1行、最大3項目。3項目に収まらなければコミットを分ける。変更が1つなら本文は省略可
- 理由・経緯は書かない。作業IDはブランチ名に入れ、コミットメッセージには入れない
- 長文、英語の見出し、絵文字は使わない
- `Co-Authored-By` の行は付けない

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
