// render・screen・getByRole・getAttribute・afterEach・cleanup の説明は、Header.test.tsx のコメントにある
import { describe, it, expect, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import HeaderIconLink from "@/components/HeaderIconLink";

afterEach(cleanup);

describe("HeaderIconLink", () => {
  // href には、本物の画面にはないURLを渡す。
  // 部品の中に決まったURLが書かれていたら、渡した値と合わずに失敗する
  it('name="clock"なら、リンクの名前が「履歴」で、リンク先が渡したhref', () => {
    render(<HeaderIconLink name="clock" href="/test-clock" />);

    const link = screen.getByRole("link", { name: "履歴" });

    expect(link.getAttribute("href")).toBe("/test-clock");
  });

  it('name="menu"なら、リンクの名前が「復習ステータス」で、リンク先が渡したhref', () => {
    render(<HeaderIconLink name="menu" href="/test-menu" />);

    const link = screen.getByRole("link", { name: "復習ステータス" });

    expect(link.getAttribute("href")).toBe("/test-menu");
  });
});
