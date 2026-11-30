import { readFile } from "node:fs/promises";
import path from "node:path";

export default async function SpikePage() {
  const filePath = path.join(
    process.cwd(),
    "public",
    "note-files",
    "spring",
    "data",
    "01_jpa-entity-mapping.html",
  );
  const html = await readFile(filePath, "utf-8");

  return (
    <main>
      <h1>試作：srcdocで表示</h1>
      <iframe
        srcDoc={html}
        sandbox=""
        title="ノート"
        style={{ width: "100%", height: "800px" }}
      />
    </main>
  );
}
