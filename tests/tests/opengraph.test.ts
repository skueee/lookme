import { test, describe, expect, vi } from "vitest";
import { createContainerWithTarget } from "../lib/tabs";
import { init } from "../../src/tabs/opengraph/opengraph";

describe("OpenGraph", () => {
  const messages = {
    opengraphNotFound: "Cannot find OpenGraph data",
    opengraphPropsTitle: "Title",
    opengraphPropsType: "Type",
    opengraphPropsImage: "Image",
    opengraphPropsURL: "URL",
    opengraphPropsDescription: "Description",
    opengraphPropsSiteName: "Site name",
    opengraphPropsVideo: "Video",
    opengraphPropsArticleAuthor: "Article author",
  };

  test("Correctly shows all the data with example 1", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };

    const html = `
      <html>
        <head>
          <meta property="og:title" content="An example article" />
          <meta property="og:type" content="article" />
          <meta property="og:image" content="https://example.com/image.jpg" />
          <meta property="og:url" content="https://example.com/article" />
          <meta property="og:description" content="A description of the article" />
          <meta property="og:site_name" content="Example Site" />
          <meta property="og:video" content="https://example.com/video.mp4" />
          <meta property="og:article:author" content="Ada Lovelace" />
        </head>
      </html>`;

    await init(
      container,
      { url: "https://example.com/article", html: html },
      i18n,
    );

    expect(target.textContent).toContain("Title");
    expect(target.textContent).toContain("An example article");
    expect(target.textContent).toContain("Type");
    expect(target.textContent).toContain("article");
    expect(target.textContent).toContain("Image");
    expect(target.textContent).toContain("https://example.com/image.jpg");
    expect(target.textContent).toContain("URL");
    expect(target.textContent).toContain("https://example.com/article");
    expect(target.textContent).toContain("Description");
    expect(target.textContent).toContain("A description of the article");
    expect(target.textContent).toContain("Site name");
    expect(target.textContent).toContain("Example Site");
    expect(target.textContent).toContain("Video");
    expect(target.textContent).toContain("https://example.com/video.mp4");
    expect(target.textContent).toContain("Article author");
    expect(target.textContent).toContain("Ada Lovelace");
  });
  test("Correctly shows all the data with example 2", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };

    const html = `
      <html>
        <head>
          <meta name="og:title" content="A website" />
          <meta name="og:site_name" content="Example" />
          <meta name="description" content="This is not OpenGraph data" />
          <meta property="twitter:title" content="Neither is this" />
        </head>
      </html>`;

    await init(container, { url: "https://example.com/", html: html }, i18n);

    expect(target.textContent).toContain("A website");
    expect(target.textContent).toContain("Example");
    expect(target.textContent).not.toContain("This is not OpenGraph data");
    expect(target.textContent).not.toContain("Neither is this");
    expect(i18n.getMessage).not.toHaveBeenCalledWith("opengraphNotFound");
  });
  test("Do not show data when there is no OpenGraph data", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };

    const html = `
      <html>
        <head>
          <title>Example</title>
          <meta name="description" content="A regular description" />
        </head>
      </html>`;

    await init(container, { url: "https://example.com/", html: html }, i18n);

    expect(target.textContent).toContain("Cannot find OpenGraph data");
    expect(target.textContent).not.toContain("A regular description");
    expect(i18n.getMessage).toHaveBeenCalledWith("opengraphNotFound");
  });
});
