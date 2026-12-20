import { test, describe, expect, vi, afterEach } from "vitest";
import { createContainerWithTarget } from "../lib/tabs";
import { init } from "../../src/tabs/rdap/rdap";

describe("RDAP", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const messages = {
    rdapNotFound: "Cannot find RDAP data",
    rdapEventsSection: "Events",
    rdapEntitiesSection: "Entities",
    rdapNoEvents: "No events",
    rdapNoEntities: "No entities",
  };

  test("Correctly shows all the data with example 1", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        json: async () => ({
          services: [[["dev"], ["https://rdap.registry.example/"]]],
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          links: [
            {
              rel: "self",
              href: "https://rdap.registry.example/domain/example.dev",
            },
            {
              rel: "related",
              type: "application/rdap+json",
              href: "https://rdap.registrar.example/domain/example.dev",
            },
          ],
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          events: [
            {
              eventAction: "registration",
              eventDate: "2020-01-02T00:00:00Z",
            },
            {
              eventAction: "expiration",
              eventDate: "2030-01-02T00:00:00Z",
            },
          ],
          entities: [
            {
              handle: "REGISTRAR-1",
              roles: ["registrar"],
              vcardArray: [
                "vcard",
                [
                  ["fn", {}, "text", "Example Registrar"],
                  ["email", {}, "text", "support@registrar.example"],
                  ["tel", {}, "uri", "tel:+1.5551234567"],
                  ["org", {}, "text", "Example Registrar Inc."],
                  ["url", {}, "uri", "https://registrar.example/"],
                  [
                    "contact-uri",
                    {},
                    "uri",
                    "https://registrar.example/contact",
                  ],
                ],
              ],
            },
          ],
        }),
      });
    vi.stubGlobal("fetch", fetchMock);

    await init(container, { url: new URL("https://www.example.dev/") }, i18n);

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "https://data.iana.org/rdap/dns.json",
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "https://rdap.registry.example/domain/example.dev",
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      "https://rdap.registrar.example/domain/example.dev",
    );

    expect(target.textContent).toContain("Events");
    expect(target.textContent).toContain("registration");
    expect(target.textContent).toContain("expiration");
    expect(target.textContent).toContain("Entities");
    expect(target.textContent).toContain("Example Registrar");
    expect(target.textContent).toContain("support@registrar.example");
    expect(target.textContent).toContain("+1.5551234567");
    expect(target.textContent).toContain("Example Registrar Inc.");
    expect(target.textContent).toContain("https://registrar.example/");
    expect(target.textContent).toContain("https://registrar.example/contact");
    expect(i18n.getMessage).not.toHaveBeenCalledWith("rdapNotFound");
  });
  test("Correctly shows all the data with example 2", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        json: async () => ({
          services: [[["com"], ["https://rdap.registry.example"]]],
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({
          links: [
            {
              rel: "self",
              href: "https://rdap.registry.example/domain/example.com",
            },
            {
              rel: "related",
              type: "application/rdap+json",
              href: "https://rdap.registrar.example/domain/example.com",
            },
          ],
        }),
      })
      .mockResolvedValueOnce({
        json: async () => ({ events: [], entities: [] }),
      });
    vi.stubGlobal("fetch", fetchMock);

    await init(
      container,
      { url: new URL("https://subdomain.example.com/path") },
      i18n,
    );

    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "https://rdap.registry.example/domain/example.com",
    );
    expect(target.textContent).toContain("No events");
    expect(target.textContent).toContain("No entities");
    expect(i18n.getMessage).toHaveBeenCalledWith("rdapNoEvents");
    expect(i18n.getMessage).toHaveBeenCalledWith("rdapNoEntities");
  });
  test("Do not show data when there is no RDAP server for the TLD", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };
    const fetchMock = vi.fn().mockResolvedValueOnce({
      json: async () => ({
        services: [[["com"], ["https://rdap.registry.example"]]],
      }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await init(container, { url: new URL("https://example.dev/") }, i18n);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(target.textContent).toContain("Cannot find RDAP data");
    expect(target.textContent).not.toContain("Events");
    expect(i18n.getMessage).toHaveBeenCalledWith("rdapNotFound");
  });
  test("Do not show data when the RDAP request fails", async () => {
    const { container, target } = createContainerWithTarget();
    const i18n = { getMessage: vi.fn((key) => messages[key]) };
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error("Network error"));
    vi.stubGlobal("fetch", fetchMock);

    await init(container, { url: new URL("https://example.com/") }, i18n);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(target.textContent).toContain("Cannot find RDAP data");
    expect(i18n.getMessage).toHaveBeenCalledWith("rdapNotFound");
  });
});
