import { describe, it, expect, afterEach, vi } from "vitest";
import { getToday, formatDate } from "@/lib/date";

describe("テストの環境", () => {
  it("テストは日本時間（UTCより9時間=540分進み）で動く", () => {
    // vitest.config.mts の env で TZ を Asia/Tokyo にしているか
    expect(new Date(2026, 9, 19).getTimezoneOffset()).toBe(-540);
  });
});

describe("getToday", () => {
  it("固定した今日の日付 2026-10-19 を返す", () => {
    expect(getToday()).toBe("2026-10-19");
  });
});

describe("formatDate", () => {
  it.each([
    ["2026-10-18", "2026年10月18日（日）"],
    ["2026-10-19", "2026年10月19日（月）"],
    ["2026-10-20", "2026年10月20日（火）"],
    ["2026-10-21", "2026年10月21日（水）"],
    ["2026-10-22", "2026年10月22日（木）"],
    ["2026-10-23", "2026年10月23日（金）"],
    ["2026-10-24", "2026年10月24日（土）"],
  ])("曜日を付ける：%j を %j にする", (input, expected) => {
    expect(formatDate(input)).toBe(expected);
  });

  it("月・日の頭の0を外す", () => {
    expect(formatDate("2026-01-04")).toBe("2026年1月4日（日）");
  });

  it("うるう年の2月29日（2028-02-29）を表示する", () => {
    expect(formatDate("2028-02-29")).toBe("2028年2月29日（火）");
  });

  it.each([
    "2026/10/19",
    "2026-1-04",
    "2026-01-4",
    "",
    "2026-10-19T00:00",
    " 2026-10-19",
    "26-10-19",
    "02026-10-19",
  ])("形式が違う %j のときは Error を投げる", (input) => {
    expect(() => formatDate(input)).toThrow(
      new Error(`日付の形式が違います：${input}`),
    );
  });

  it.each([
    "2026-02-30",
    "2026-13-01",
    "2026-00-10",
    "2026-10-00",
    "2026-02-29",
  ])("存在しない日付 %j のときは RangeError を投げる", (input) => {
    expect(() => formatDate(input)).toThrow(
      new RangeError(`存在しない日付です：${input}`),
    );
  });

  describe("時間帯が日本と違うとき", () => {
    afterEach(() => {
      vi.unstubAllEnvs();
    });

    it("ロサンゼルスの時間帯でも 2026年10月19日（月）にする", () => {
      vi.stubEnv("TZ", "America/Los_Angeles");
      // 時間帯が本当にロサンゼルスに変わったか
      // 10月19日は夏時間なので、UTCより7時間=420分遅れ（冬は8時間=480分）
      // 夏時間のルールが変わり、Node の時間帯データが更新されると、この値も変わる
      expect(new Date(2026, 9, 19).getTimezoneOffset()).toBe(420);
      expect(formatDate("2026-10-19")).toBe("2026年10月19日（月）");
    });
  });
});
