import { test, describe, expect, vi } from "vitest";
import { createContainerWithTarget } from "../lib/tabs";
import { init } from "../../src/tabs/links/links";

describe("Links", () => {
  const messages = {
    linksCategoryLanguages: "Languages",
    linksCategoryFeeds: "Feeds",
    linksCategoryMe: "Me",
    linksCategoryDirections: "Directions",
    linksCategoryDirectionsPrev: "Previous",
    linksCategoryDirectionsNext: "Next",
    linksCategoryDirectionsFirst: "First",
    linksCategoryDirectionsLast: "Last",
    linksCategoryIcons: "Icons",
    linksCategoryIconsIcon: "Icon",
    linksCategoryIconsAppleTouchIcon: "Apple Touch Icon",
    linksCategoryMisc: "Miscellaneous",
    linksCategoryMiscCanonical: "Canonical",
    linksCategoryMiscManifest: "Manifest",
    linksCategoryMiscLicense: "License",
    linksCategoryMiscSitemap: "Sitemap",
  };

  test("Correctly shows all the data with example 1", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };

    const html = `
      <html>
        <head>
          <link rel="alternate" hreflang="fr" href="https://example.com/fr" />
          <link rel="alternate" type="application/rss+xml" href="https://example.com/feed.xml" />
          <link rel="icon" href="https://example.com/favicon.ico" />
          <link rel="apple-touch-icon" href="https://example.com/apple-touch-icon.png" />
          <link rel="canonical" href="https://example.com/article" />
          <link rel="manifest" href="https://example.com/manifest.webmanifest" />
          <link rel="license" href="https://example.com/license" />
          <link rel="sitemap" href="https://example.com/sitemap.xml" />
          <link rel="stylesheet" href="https://example.com/style.css" />
        </head>
        <body>
          <a rel="me" href="https://social.example/@ada">Ada's profile</a>
          <a rel="prev" href="https://example.com/prev">Previous page</a>
          <a rel="next" href="https://example.com/next">Next page</a>
          <a rel="first" href="https://example.com/first">First page</a>
          <a rel="last" href="https://example.com/last">Last page</a>
          <a rel="nofollow" href="https://example.com/unrelated">Unrelated</a>
        </body>
      </html>`;

    await init(
      container,
      { url: "https://example.com/article", html: html },
      i18n,
    );

    expect(target.textContent).toContain("Languages");
    expect(target.textContent).toContain("fr");
    expect(target.textContent).toContain("https://example.com/fr");
    expect(target.textContent).toContain("Feeds");
    expect(target.textContent).toContain("application/rss+xml");
    expect(target.textContent).toContain("https://example.com/feed.xml");
    expect(target.textContent).toContain("Me");
    expect(target.textContent).toContain("Ada's profile");
    expect(target.textContent).toContain("https://social.example/@ada");
    expect(target.textContent).toContain("Directions");
    expect(target.textContent).toContain("Previous");
    expect(target.textContent).toContain("https://example.com/prev");
    expect(target.textContent).toContain("Next");
    expect(target.textContent).toContain("https://example.com/next");
    expect(target.textContent).toContain("First");
    expect(target.textContent).toContain("https://example.com/first");
    expect(target.textContent).toContain("Last");
    expect(target.textContent).toContain("https://example.com/last");
    expect(target.textContent).toContain("Icons");
    expect(target.textContent).toContain("Icon");
    expect(target.textContent).toContain("https://example.com/favicon.ico");
    expect(target.textContent).toContain("Apple Touch Icon");
    expect(target.textContent).toContain(
      "https://example.com/apple-touch-icon.png",
    );
    expect(target.textContent).toContain("Miscellaneous");
    expect(target.textContent).toContain("Canonical");
    expect(target.textContent).toContain("https://example.com/article");
    expect(target.textContent).toContain("Manifest");
    expect(target.textContent).toContain(
      "https://example.com/manifest.webmanifest",
    );
    expect(target.textContent).toContain("License");
    expect(target.textContent).toContain("https://example.com/license");
    expect(target.textContent).toContain("Sitemap");
    expect(target.textContent).toContain("https://example.com/sitemap.xml");
    expect(target.textContent).not.toContain("https://example.com/style.css");
    expect(target.textContent).not.toContain("https://example.com/unrelated");
  });

  test("Correctly shows data for multi-token rel attributes", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };

    const html = `
      <main>
        <a rel="external me" href="https://example.org/ada">Other profile</a>
        <link rel="me nofollow" href="https://social.example/@ada" />
        <a rel="prev nofollow" href="https://example.org/prev">Previous page</a>
      </main>`;

    await init(container, { url: "https://example.org/", html: html }, i18n);

    expect(target.textContent).toContain("Other profile");
    expect(target.textContent).toContain("https://example.org/ada");
    expect(target.textContent).toContain("https://social.example/@ada");
    expect(target.textContent).toContain("Previous");
    expect(target.textContent).toContain("https://example.org/prev");
  });

  test("Matches rel tokens case-insensitively", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };

    const html = `
      <main>
        <a rel="ME" href="https://example.com/ada">Ada</a>
        <link rel="Canonical" href="https://example.com/article" />
        <a rel="NEXT" href="https://example.com/next">Next page</a>
        <link rel="Apple-Touch-Icon" href="https://example.com/apple.png" />
      </main>`;

    await init(
      container,
      { url: "https://example.com/article", html: html },
      i18n,
    );

    expect(target.textContent).toContain("Me");
    expect(target.textContent).toContain("Ada");
    expect(target.textContent).toContain("https://example.com/ada");
    expect(target.textContent).toContain("Miscellaneous");
    expect(target.textContent).toContain("Canonical");
    expect(target.textContent).toContain("https://example.com/article");
    expect(target.textContent).toContain("Directions");
    expect(target.textContent).toContain("Next");
    expect(target.textContent).toContain("https://example.com/next");
    expect(target.textContent).toContain("Icons");
    expect(target.textContent).toContain("Apple Touch Icon");
    expect(target.textContent).toContain("https://example.com/apple.png");
  });

  test("Ignores unknown rel tokens without crashing", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };

    const html = `
      <main>
        <a rel="nofollow ugc" href="https://example.com/ignored">Ignored</a>
        <a rel="constructor" href="https://example.com/constructor">Constructor</a>
        <link rel="toString" href="https://example.com/toString" />
        <a rel="__proto__" href="https://example.com/proto">Proto</a>
        <a rel="me" href="https://example.com/ada">Ada</a>
      </main>`;

    await init(container, { url: "https://example.com/", html: html }, i18n);

    expect(target.textContent).toContain("Ada");
    expect(target.textContent).toContain("https://example.com/ada");
    expect(target.textContent).not.toContain("https://example.com/ignored");
    expect(target.textContent).not.toContain("https://example.com/constructor");
    expect(target.textContent).not.toContain("https://example.com/toString");
    expect(target.textContent).not.toContain("https://example.com/proto");
  });

  test("Ignores alternate links that are neither language alternatives nor feeds", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };

    const html = `
      <head>
        <link rel="alternate stylesheet" href="https://example.com/dark.css" title="Dark" />
        <link rel="alternate" type="application/pdf" href="https://example.com/article.pdf" />
        <link rel="alternate" href="https://example.com/print" />
      </head>
      <body>
        <a rel="me" href="https://example.com/ada">Ada</a>
      </body>`;

    await init(container, { url: "https://example.com/", html: html }, i18n);

    expect(target.textContent).toContain("Ada");
    expect(target.textContent).toContain("https://example.com/ada");
    expect(target.textContent).not.toContain("https://example.com/dark.css");
    expect(target.textContent).not.toContain("https://example.com/article.pdf");
    expect(target.textContent).not.toContain("https://example.com/print");
  });

  test("Matches feed MIME types case-insensitively", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };

    const html = `
      <head>
        <link rel="alternate" type="Application/RSS+XML" href="https://example.com/feed.xml" />
        <link rel="alternate" type="APPLICATION/ATOM+XML" href="https://example.com/atom.xml" />
        <link rel="alternate" type="Application/Feed+JSON" href="https://example.com/feed.json" />
      </head>`;

    await init(container, { url: "https://example.com/", html: html }, i18n);

    expect(target.textContent).toContain("Feeds");
    expect(target.textContent).toContain("https://example.com/feed.xml");
    expect(target.textContent).toContain("https://example.com/atom.xml");
    expect(target.textContent).toContain("https://example.com/feed.json");
  });

  test("Ignores link elements and anchors without an href", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };

    const html = `
      <head>
        <link rel="canonical" />
      </head>
      <body>
        <a rel="me">No href profile</a>
      </body>`;

    await init(container, { url: "https://example.com/", html: html }, i18n);

    expect(target.querySelectorAll("a")).toHaveLength(0);
    expect(target.textContent).not.toContain("No href profile");
  });

  test("Does not duplicate entries when a rel token is repeated", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };

    const html = `<a rel="me me" href="https://example.com/ada">Ada</a>`;

    await init(container, { url: "https://example.com/", html: html }, i18n);

    expect(target.querySelectorAll("a")).toHaveLength(1);
    expect(target.textContent).toContain("Ada");
  });

  test("Does not show anything when there are no supported links", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };

    const html = `
      <main>
        <link rel="stylesheet" href="https://example.com/style.css" />
        <a rel="nofollow" href="https://example.com/unrelated">Unrelated</a>
        <a href="https://example.com/plain">Plain link</a>
      </main>`;

    await init(container, { url: "https://example.com/", html: html }, i18n);

    expect(target.textContent).not.toContain("https://example.com/unrelated");
    expect(target.textContent).not.toContain("https://example.com/plain");
  });
});
