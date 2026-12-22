/**
 * "Initialize" the tab: load and show the data
 *
 * @param {HTMLElement} container - Element where the tab is rendered
 * @param {{URL: string, HTML: string}} pageData - URL and HTML of the current page
 * @param {typeof browser.i18n} i18n - The i18n object to getMessage()
 * @returns {Promise<void>}
 */
export async function init(container, pageData, i18n) {
  console.log(1)
  const links = parseLinks(pageData)
  console.log(links)

  console.log(2)
  const html = createHtml(links)
  console.log(html)

  const div = await container.querySelector("#content-container");
  div.innerHTML = html;
}

/**
 * @type {Object<string, Function>}
 */
const compatibleRels = {
  "alternate": parseAlternate,
  "me": parseMe,
  "next": parseDirection,
  "prev": parseDirection,
  "first": parseDirection,
  "last": parseDirection,
  "icon": parseIcon,
  "apple-touch-icon": parseIcon,
  "canonical": parseMisc,
  "manifest": parseMisc,
  "license": parseMisc,
  "sitemap": parseMisc,
};

/**
 * Parses every link on the page, checks what it is, and returns a dictionnary with links needed for the tab
 *
 * @param {{url: string, html: string}} pageData
 */
function parseLinks(pageData) {
  const doc = new DOMParser().parseFromString(pageData.html, "text/html")
  const links = [...doc.querySelectorAll("link"), ...doc.querySelectorAll("a")];

  const result = {}

  for (let i in links) {
    if (!links[i].rel) continue;
    const rels = links[i].rel.split(" ")
    for (let j in rels) {
      if (!compatibleRels[rels[j]]) continue;

      /** @type {[string, [string, string]]} */
      const returned = compatibleRels[rels[j]](links[i], rels[j]);
      (result[returned[0]] ??= []).push(returned[1])
    }
  }

  return result
}

/**
 * Handles "alternate" rels
 *
 * @param {HTMLLinkElement | HTMLAnchorElement} link
 * @param {string} _matched - The rel that matched
 * @returns {[string, [string, string]]}
 */
function parseAlternate(link, _matched) {
  const feeds = ["application/rss+xml", "application/atom+xml", "application/feed+json"]

  if (link.hreflang) {
    return ["Language", [link.hreflang, link.href]]
  } else if (link.type && feeds.includes(link.type)) {
    return ["Feeds", [link.type, link.href]]
  }
}

/**
 * Handles "me" rels
 *
 * @param {HTMLLinkElement | HTMLAnchorElement} link
 * @param {string} _matched - The rel that matched
 * @returns {[string, [string, string]]}
 */
function parseMe(link, _matched) {
  return ["Me", [link.textContent, link.href]]
}

/**
 * Handles "next", "prev", "first", "last" rels
 *
 * @param {HTMLLinkElement | HTMLAnchorElement} link
 * @param {string} matched - The rel that matched
 * @returns {[string, [string, string]]}
 */
function parseDirection(link, matched) {
  return ["Direction", [matched, link.href]]
}

/**
 * Handles "icon", "apple-touch-icon" rels
 *
 * @param {HTMLLinkElement | HTMLAnchorElement} link
 * @param {string} matched - The rel that matched
 * @returns {[string, [string, string]]}
 */
function parseIcon(link, matched) {
  let label = ""
  if (matched == "icon") {
    label = "Icon"
  } else if (matched == "apple-touch-icon") {
    label = "Apple Touch Icon"
  }

  return ["Icon", [label, link.href]]
}

/**
 * Handles "canonical", "manifest", "license", "sitemap" rels
 *
 * @param {HTMLLinkElement | HTMLAnchorElement} link
 * @param {string} matched - The rel that matched
 * @returns {[string, [string, string]]}
 */
function parseMisc(link, matched) {
  let match = {
    canonical: "Canonical",
    manifest: "Manifest",
    license: "License",
    sitemap: "Sitemap",
  }

  return ["Miscellaneous", [match[matched], link.href]]
}

/**
 * Creates the HTML to render
 *
 * @param {Record<string, [string, string][]>} links
 * @returns {string}
 */
function createHtml(links) {
  return Object.entries(links)
    .map(([groupTitle, entries]) => {
      const itemsHtml = entries
        .map(([key, value]) => `<li class="text-regular"><span class="text-bold">${key}: </span><a href="${value}">${value}</a></li>`)
        .join("");

      return `
        <details>
          <summary class="text-bold" style="font-size: 1.3rem">${groupTitle}</summary>
          <ul>
            ${itemsHtml}
          </ul>
        </details>
      `;
    })
    .join("");
}
