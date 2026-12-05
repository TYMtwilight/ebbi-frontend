import { describe, it, expect } from "vitest";
import { getToday } from "@/lib/date";

describe("getToday", () => {
  it("固定した今日の日付 2026-10-19 を返す", () => {
    expect(getToday()).toBe("2026-10-19");
  });
});
