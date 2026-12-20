import { test, describe, expect, vi } from "vitest";
import { createContainerWithTarget } from "../lib/tabs";
import { init } from "../../src/tabs/relme/relme";

describe("rel=me", () => {
  test("Correctly shows all the data with example 1", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "Cannot find any rel=me links") };

    const html = `
      <html>
        <head>
          <link rel="me" href="https://social.example/@ada" />
        </head>
        <body>
          <a rel="me" href="https://github.com/ada">GitHub</a>
          <a href="https://example.com/not-me">Not a rel=me link</a>
        </body>
      </html>`;

    await init(container, { url: "https://example.com/", html: html }, i18n);

    expect(i18n.getMessage).not.toHaveBeenCalled();

    expect(target.textContent).toContain("https://social.example/@ada");
    expect(target.textContent).toContain("GitHub:");
    expect(target.textContent).toContain("https://github.com/ada");
    expect(target.textContent).not.toContain("https://example.com/not-me");
  });
  test("Correctly shows all the data with example 2", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "Cannot find any rel=me links") };

    const html = `
      <main>
        <a rel="me" href="https://example.com/ada">https://example.com/ada</a>
        <a rel="external me" href="https://example.org/ada">Other profile</a>
      </main>`;

    await init(container, { url: "https://example.com/", html: html }, i18n);

    expect(i18n.getMessage).not.toHaveBeenCalled();

    const links = target.querySelectorAll("a");
    expect(links).toHaveLength(2);
    expect(links[0].getAttribute("href")).toBe("https://example.com/ada");
    expect(links[1].getAttribute("href")).toBe("https://example.org/ada");
    expect(target.textContent).toContain("Other profile:");
  });
  test("Do not show data when there are no rel=me links", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "Cannot find any rel=me links") };

    const html = `
      <main>
        <a rel="external" href="https://social.example/@ada">Social profile</a>
        <a href="https://github.com/ada">GitHub</a>
      </main>`;

    await init(container, { url: "https://example.com/", html: html }, i18n);

    expect(target.textContent).toContain("Cannot find any rel=me links");
    expect(target.querySelectorAll("a")).toHaveLength(0);
    expect(i18n.getMessage).toHaveBeenCalledWith("relmeNotFound");
  });
});
