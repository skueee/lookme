export async function init(container, pageData, i18n) {
  let html = ``

  const links = parseLinks(pageData);
  if (links.length < 1) {
    html = `<p class="text-bold">${i18n.getMessage("relmeNotFound")}</p>`
  } else {
    const html = createHtml(links);
  }

  const div = await container.querySelector("#content-container");
  div.innerHTML = html;
}

function parseLinks(pageData) {
  const doc = new DOMParser().parseFromString(pageData.html, "text/html");

  const links = [...doc.querySelectorAll("link"), ...doc.querySelectorAll("a")];
  let result = [];

  return links.filter((link) => link.relList.contains("me"));
}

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
