/**
 * "Initialize" the tab: load and show the data
 *
 * @param {HTMLElement} container - Element where the tab is rendered
 * @param {{URL: string, HTML: string}} pageData - URL and HTML of the current page
 * @param {typeof browser.i18n} i18n - The i18n object to getMessage()
 * @returns {Promise<void>}
 */
export async function init(container, pageData, i18n) {
  let html = "";

  const links = parseLinks(pageData, i18n);
  if (Object.keys(links).length < 1) {
    html = `<p class="text-bold">${i18n.getMessage("linksNotFound")}</p>`;
  } else {
    html = createHtml(links);
  }

  const div = await container.querySelector("#content-container");
  div.innerHTML = html;
}

/**
 * @type {Object<string, Function>}
 */
const compatibleRels = {
  alternate: parseAlternate,
  me: parseMe,
  next: parseDirection,
  prev: parseDirection,
  first: parseDirection,
  last: parseDirection,
  icon: parseIcon,
  "apple-touch-icon": parseIcon,
  canonical: parseMisc,
  manifest: parseMisc,
  license: parseMisc,
  sitemap: parseMisc,
};

/**
 * Parses every link on the page, checks what it is, and returns a dictionnary with links needed for the tab
 *
 * @param {{url: string, html: string}} pageData
 * @param {typeof brower.i18n} i18n
 */
function parseLinks(pageData, i18n) {
  const doc = new DOMParser().parseFromString(pageData.html, "text/html");
  const links = [...doc.querySelectorAll("link"), ...doc.querySelectorAll("a")];

  const result = {};

  for (let i in links) {
    if (!links[i].rel || !links[i].href) continue;
    const rels = links[i].rel.toLowerCase().split(" ");
    for (let j in rels) {
      if (!Object.hasOwn(compatibleRels, rels[j])) continue;

      /** @type {[string, [string, string]] | undefined} */
      const returned = compatibleRels[rels[j]](links[i], rels[j], i18n);
      if (returned == undefined) continue;
      (result[returned[0]] ??= []).push(returned[1]);
    }
  }

  return result;
}

/**
 * Handles "alternate" rels
 *
 * @param {HTMLLinkElement | HTMLAnchorElement} link
 * @param {string} _matched - The rel that matched
 * @returns {[string, [string, string]]}
 */
function parseAlternate(link, _matched, i18n) {
  const feeds = [
    "application/rss+xml",
    "application/atom+xml",
    "application/feed+json",
  ];

  if (link.hreflang) {
    return [
      i18n.getMessage("linksCategoryLanguages"),
      [link.hreflang, link.href],
    ];
  } else if (link.type && feeds.includes(link.type.toLowerCase())) {
    return [
      i18n.getMessage("linksCategoryFeeds"),
      [link.type.toLowerCase(), link.href],
    ];
  }

  return undefined;
}

/**
 * Handles "me" rels
 *
 * @param {HTMLLinkElement | HTMLAnchorElement} link
 * @param {string} _matched - The rel that matched
 * @returns {[string, [string, string]]}
 */
function parseMe(link, _matched, i18n) {
  return [i18n.getMessage("linksCategoryMe"), [link.textContent, link.href]];
}

/**
 * Handles "next", "prev", "first", "last" rels
 *
 * @param {HTMLLinkElement | HTMLAnchorElement} link
 * @param {string} matched - The rel that matched
 * @returns {[string, [string, string]]}
 */
function parseDirection(link, matched, i18n) {
  const matches = {
    prev: i18n.getMessage("linksCategoryDirectionsPrev"),
    next: i18n.getMessage("linksCategoryDirectionsNext"),
    first: i18n.getMessage("linksCategoryDirectionsFirst"),
    last: i18n.getMessage("linksCategoryDirectionsLast"),
  };

  return [
    i18n.getMessage("linksCategoryDirections"),
    [matches[matched], link.href],
  ];
}

/**
 * Handles "icon", "apple-touch-icon" rels
 *
 * @param {HTMLLinkElement | HTMLAnchorElement} link
 * @param {string} matched - The rel that matched
 * @returns {[string, [string, string]]}
 */
function parseIcon(link, matched, i18n) {
  const matches = {
    icon: i18n.getMessage("linksCategoryIconsIcon"),
    "apple-touch-icon": i18n.getMessage("linksCategoryIconsAppleTouchIcon"),
  };

  return [i18n.getMessage("linksCategoryIcons"), [matches[matched], link.href]];
}

/**
 * Handles "canonical", "manifest", "license", "sitemap" rels
 *
 * @param {HTMLLinkElement | HTMLAnchorElement} link
 * @param {string} matched - The rel that matched
 * @returns {[string, [string, string]]}
 */
function parseMisc(link, matched, i18n) {
  let match = {
    canonical: i18n.getMessage("linksCategoryMiscCanonical"),
    manifest: i18n.getMessage("linksCategoryMiscManifest"),
    license: i18n.getMessage("linksCategoryMiscLicense"),
    sitemap: i18n.getMessage("linksCategoryMiscSitemap"),
  };

  return [i18n.getMessage("linksCategoryMisc"), [match[matched], link.href]];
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
        .map(
          ([key, value]) =>
            `<li class="text-regular"><span class="text-bold">${key}: </span><a href="${value}">${value}</a></li>`,
        )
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
