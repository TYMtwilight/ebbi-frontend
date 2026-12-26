// @testing-library/react は、部品をテスト用の画面に表示し、その中の要素を探すための道具
import { describe, it, expect, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Header from "@/components/Header";

afterEach(cleanup);

describe("Header", () => {
  it("ロゴのリンクの名前が「ebbi ホーム」で、リンク先が「/」", () => {
    // ここでは、childrenがあるときのロゴを確かめる（ないときは3件目で確かめる）
    render(
      <Header>
        <a href="/test">テスト用のリンク</a>
      </Header>,
    );

    const logoLink = screen.getByRole("link", { name: "ebbi ホーム" });

    expect(logoLink.getAttribute("href")).toBe("/");
  });

  it("childrenに渡したものが表示される", () => {
    render(
      <Header>
        <a href="/test">テスト用のリンク</a>
      </Header>,
    );

    expect(screen.getByRole("link", { name: "テスト用のリンク" })).toBeTruthy();
  });

  it("childrenがなくても、ロゴのリンクが表示される", () => {
    render(<Header />);

    const logoLink = screen.getByRole("link", { name: "ebbi ホーム" });

    // リンクの名前は aria-label で決まり、ロゴが消えても変わらないので、中の文字も確かめる
    expect(logoLink.textContent).toBe("ebbi");
  });
});
