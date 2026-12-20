import { test, describe, expect, vi } from "vitest";
import { createContainerWithTarget } from "../lib/tabs";
import { init } from "../../src/tabs/hcard/hcard";

describe("hCard", () => {
  test("Correctly shows all the data with example 1", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "Cannot find an HCard") };

    const html = `
      <div>
        <ul class="vcard">
          <li class="fn">Joseph Doe</li>
          <li class="nickname">Joe</li>
          <li class="org">The Example Company</li>
          <li class="tel">604-555-1234</li>
          <li><a class="url" href="http://skue.dev/">http://skue.dev/</a></li>
        </ul>
      </div>`;

    await init(container, { url: "http://skue.dev/", html: html }, i18n);

    expect(i18n.getMessage).not.toHaveBeenCalled();

    expect(target.textContent).toContain("Joseph Doe");
    expect(target.textContent).toContain("Joe");
    expect(target.textContent).toContain("The Example Company");
    expect(target.textContent).toContain("604-555-1234");
  });
  test("Correctly shows all the data with example 2", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "Cannot find an HCard") };

    const html = `
      <div class="h-card">
        <img class="u-photo" src="https://example.com/photo.jpg" alt="Portrait" />
        <a class="p-name u-url" href="https://example.com/">Ada Lovelace</a>
        <p class="p-note">Mathematician &amp; writer.</p>
        <span class="p-org">Analytical Engine Lab</span>
      </div>`;

    await init(container, { url: "https://example.com/", html: html }, i18n);

    expect(i18n.getMessage).not.toHaveBeenCalled();

    expect(target.textContent).toContain("Ada Lovelace");
    expect(target.textContent).toContain("Mathematician & writer.");
    expect(target.textContent).toContain("Analytical Engine Lab");
  });
  test("Correctly shows all the data with example 3", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "Cannot find an HCard") };

    const html = `
      <div class="vcard">
        <a class="fn url" href="https://example.com/grace">Grace Hopper</a>
      </div>`;

    await init(
      container,
      { url: "https://example.com/grace", html: html },
      i18n,
    );

    expect(i18n.getMessage).not.toHaveBeenCalled();

    expect(target.textContent).toContain("Grace Hopper");
    expect(target.textContent).toContain("https://example.com/grace");
  });
  test("Correctly shows all the data with example 4", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "Cannot find an HCard") };

    const html = `
      <div class="vcard">
        <span class="fn">Marie Curie</span>
        <a class="url" href="https://example.com/marie">Personal Site</a>
        <a class="url" href="https://example.org/lab">Lab Page</a>
        <span class="tel">+33 1 40 51 11 11</span>
        <span class="tel">+32 1 40 51 22 22</span>
        <a class="email" href="mailto:marie@example.com">Work Email</a>
        <a class="email" href="mailto:curie@example.org">Lab Email</a>
      </div>`;

    await init(
      container,
      { url: "https://example.com/marie", html: html },
      i18n,
    );

    expect(i18n.getMessage).not.toHaveBeenCalled();

    expect(target.textContent).toContain("Marie Curie");
    expect(target.textContent).toContain("+33 1 40 51 11 11");
    expect(target.textContent).toContain("+32 1 40 51 22 22");
  });
  test("Correctly shows all the data with example 5", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "Cannot find an HCard") };

    const html = `
      <div class="vcard">
        <span class="fn">Linus Torvalds</span>
        <div class="org">
          <span class="organization-name">Linux Foundation</span>
          <span class="organization-unit">Kernel Team</span>
        </div>
        <div class="adr">
          <span class="locality">Portland</span>,
          <span class="region">OR</span>
          <span class="postal-code">97201</span>
          <div class="country-name">USA</div>
        </div>
      </div>`;

    await init(container, { url: "https://linux.org/", html: html }, i18n);

    expect(i18n.getMessage).not.toHaveBeenCalled();

    expect(target.textContent).toContain("Linus Torvalds");
    expect(target.textContent).toContain("Linux Foundation");
    expect(target.textContent).toContain("Kernel Team");
    expect(target.textContent).toContain("Portland");
    expect(target.textContent).toContain("OR");
    expect(target.textContent).toContain("97201");
    expect(target.textContent).toContain("USA");
  });
  test("Correctly shows all the data with example 6", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "Cannot find an HCard") };

    const html = `
      <main>
        <article class="vcard">
          <a class="fn url" href="https://other-site.com/">Guest Author</a>
        </article>
        <footer class="vcard">
          <a class="fn url" href="https://skue.dev/">Very Cool Site Owner</a>
        </footer>
      </main>`;

    await init(container, { url: "https://skue.dev/", html: html }, i18n);

    expect(i18n.getMessage).not.toHaveBeenCalled();

    expect(target.textContent).toContain("Very Cool Site Owner");
    expect(target.textContent).not.toContain("Guest Author");
  });
  test("Do not show data when there is no representative hcard", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn(() => "Cannot find an HCard") };

    const html = `
      <main>
        <div class="vcard">
          <a class="fn u-url" href="https://neal.fun/">Neal</a>
          <a class="tel">112</a>
        </div>
      </main>`;

    await init(
      container,
      { url: "https://www.ismycomputeronfire.com/", html: html },
      i18n,
    );

    expect(target.textContent).not.toContain("112");
    expect(i18n.getMessage).toHaveBeenCalled();
  });
});
