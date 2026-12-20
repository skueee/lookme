import { test, describe, expect, vi, afterEach, beforeEach } from "vitest";
import { createContainerWithTarget } from "../lib/tabs";
import { init, sendWebmention } from "../../src/tabs/webmention/webmention";

// TODO: check if it finds the URL
// TODO: check if it does not show infos if no URL
// TODO: check if it does send webmention correctly

describe("webmention", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("Find the URL if there is webmention", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "No Webmention endpoint found") };

    const html = `
    <div>
      <link rel="webmention" href="https://verycoolwebmenti.on/enpoint"/>
    </div>`;

    await init(container, { url: "", html: html }, i18n);

    expect(i18n.getMessage).not.toHaveBeenCalledWith("webmentionNotFound");
    expect(target.textContent).toContain("https://verycoolwebmenti.on/enpoint");
  });
  test("Do not show anything if there is no webmention", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "No Webmention endpoint found") };

    const html = `
      <div>
        <a href="https://nah.xyz/">Not here</a>
        <link href="https://skue.dev/" rel="me"/>
      </div>`;

    await init(container, { url: "", html: html }, i18n);

    expect(i18n.getMessage).toHaveBeenCalledWith("webmentionNotFound");
    expect(target.textContent).not.toContain("https://nah.xyz/");
    expect(target.textContent).not.toContain("https://skue.dev/");
  });
  test("Send webmention correctly", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "No Webmention endpoint found") };
    vi.mocked(fetch).mockResolvedValueOnce(new Response(null, { status: 202 }));

    const html = ``;

    sendWebmention(
      "https://source.com/hey",
      "https://target.dev/hai",
      "https://endpoint.xyz/",
    );

    expect(fetch).toHaveBeenCalledTimes(1);

    const [url, options] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe("https://endpoint.xyz/");
    expect(options?.method).toBe("POST");

    const params = new URLSearchParams(
      options?.body as URLSearchParams | string,
    );
    expect(params.get("source")).toBe("https://source.com/hey");
    expect(params.get("target")).toBe("https://target.dev/hai");
  });
});
