import { describe, it, expect, afterEach } from "vitest";
import { cleanup, render } from "@testing-library/react";
import StatusBadge from "@/components/StatusBadge";

afterEach(cleanup);

describe("StatusBadge", () => {
  it('badge="overdue"なら、「遅れ」と表示する', () => {
    const { container } = render(<StatusBadge badge="overdue" />);

    expect(container.textContent).toBe("遅れ");
  });

  it('badge="completed"なら、「完了」と表示する', () => {
    const { container } = render(<StatusBadge badge="completed" />);

    expect(container.textContent).toBe("完了");
  });

  it('badge="none"なら、何も表示しない', () => {
    const { container } = render(<StatusBadge badge="none" />);

    // 文字だけを調べると、空のバッジが残っていても気づけないので、要素がないことを確かめる
    expect(container.firstChild).toBeNull();
  });
});
