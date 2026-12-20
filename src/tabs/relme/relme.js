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

  const links = parseLinks(pageData);
  if (links.length < 1) {
    html = `<p class="text-bold">${i18n.getMessage("relmeNotFound")}</p>`;
  } else {
    html = createHtml(links);
  }

  const div = await container.querySelector("#content-container");
  div.innerHTML = html;
}

/**
 * Parses all links with a rel=me on page
 *
 * @param {{URL: string, HTML: string}} pageData - URL and HTML of the current page
 * @returns {Array<HTMLLinkElement | HTMLAnchorElement>}
 */
function parseLinks(pageData) {
  const doc = new DOMParser().parseFromString(pageData.html, "text/html");

  const links = [...doc.querySelectorAll("link"), ...doc.querySelectorAll("a")];

  return links.filter((link) => link.relList.contains("me"));
}

/**
 *
 * @param {ReturnType<parseLinks>} links
 * @returns {string}
 */
function createHtml(links) {
  return links
    .map((link) => formatLinkLabel(link.href, link.textContent))
    .join("");
}

function formatLinkLabel(href, text = "") {
  if (!text || text === href) {
    return `<p class="text-regular"><a href=${href}>${href}</a></p>`;
  }
  return `<p class="text-regular"><span class="text-bold">${text}:</span> <a href=${href}>${href}</a></p>`;
}
