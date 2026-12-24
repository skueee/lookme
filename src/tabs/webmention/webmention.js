import { resolve } from "../../lib/resolve.js";

/**
 * "Initialize" the tab: load and show the data
 *
 * @param {HTMLElement} container - Element where the tab is rendered
 * @param {{URL: string, HTML: string}} pageData - URL and HTML of the current page
 * @param {typeof browser.i18n} i18n - The i18n object to getMessage()
 * @returns {Promise<void>}
 */
export async function init(container, pageData, i18n) {
  const div = await container.querySelector("#content-container");

  const link = findWebmentionUrl(pageData);
  if (!link) {
    div.innerHTML = `<p class="text-bold">${i18n.getMessage("webmentionNotFound")}</p>`;
    return;
  } else {
    div.innerHTML = createHtml(link, i18n);
  }

  const form = div.querySelector("#webmention-send-form");
  const source = div.querySelector("#source");
  const submitButton = div.querySelector("#submit");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const value = source.value.trim();
    if (!value) return;

    sendWebmention(value, pageData.url, link);
    console.log("finish");

    submitButton.value = i18n.getMessage("webmentionFormSent");
    submitButton.style["background-color"] = "#33ff47";
    submitButton.style["color"] = "#000a01";
  });
}

/**
 * Finds the webmention endpoint URL
 *
 * @param {{URL: string, HTML: string}} pageData
 * @returns {string | null}
 */
function findWebmentionUrl(pageData) {
  const doc = new DOMParser().parseFromString(pageData.html, "text/html");

  const links = [...doc.querySelectorAll("link"), ...doc.querySelectorAll("a")];
  const link = links
    .filter((link) => link.relList.contains("webmention"))?.[0]
    ?.getAttribute("href");

  if (!link) {
    return null;
  }
  return resolve(link, pageData.url);
}

/**
 *
 * @param {string} link
 * @param {typeof browser.i18n} i18n
 * @returns {string}
 */
function createHtml(link, i18n) {
  return `
  <div style="display: flex; flex-direction: column; gap: 12px;">
    <a class="text-bold" href=${link}>${link}</a>
    <form id="webmention-send-form" style="display: flex; flex-direction: column; gap: 10px;">
      <input type="text" id="source" name="source" placeholder="${i18n.getMessage("webmentionFormSourceURL")}" class="text-regular" style="width: 100%; box-sizing: border-box; padding: 10px 12px; border-radius: 6px; font-size: 16px; border: 1px solid #ccc;">
      <input type="submit" id="submit" value="${i18n.getMessage("webmentionFormSend")}" class="text-bold" style="width: 100%; box-sizing: border-box; padding: 12px; border-radius: 6px; font-size: 16px; background-color: #000000; color: white; border: none; font-weight: bold; cursor: pointer;">
    </form>
  </div>
  `.trim();
}

/**
 * Sends a webmention
 *
 * @param {string} source - The source URL of the webmention (page mentionning)
 * @param {string} target - The target URL of the webmention (page mentionned)
 * @param {string} endpoint - The webmention endpoint
 */
export function sendWebmention(source, target, endpoint) {
  fetch(endpoint, {
    method: "POST",
    body: new URLSearchParams({
      source: source,
      target: target,
    }),
  });
}
