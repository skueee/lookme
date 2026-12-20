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
  const div = await container.querySelector("#content-container");

  const propsList = makePropsList(i18n);
  const opengraph = parseOpengraph(pageData, propsList);
  if (Object.keys(opengraph).length < 1) {
    html = `<p class="text-bold">${i18n.getMessage("opengraphNotFound")}</p>`;
  } else {
    html = createHtml(opengraph);
  }

  div.innerHTML = html;
}

/**
 * Makes a dictionnary with each possible opengraph metadata and it's localized name
 *
 * @param {typeof browser.i18n} i18n
 * @returns
 */
function makePropsList(i18n) {
  return {
    "og:title": i18n.getMessage("opengraphPropsTitle"),
    "og:type": i18n.getMessage("opengraphPropsType"),
    "og:image": i18n.getMessage("opengraphPropsImage"),
    "og:url": i18n.getMessage("opengraphPropsURL"),
    "og:description": i18n.getMessage("opengraphPropsDescription"),
    "og:site_name": i18n.getMessage("opengraphPropsSiteName"),
    "og:video": i18n.getMessage("opengraphPropsVideo"),
    "og:article:author": i18n.getMessage("opengraphPropsArticleAuthor"),
  };
}

/**
 * Finds all the opengraph data and put it in a key-value dict
 *
 * @param {{URL: string, HTML: string}} pageData - URL and HTML of the current page
 * @param {ReturnType<typeof makePropsList>} propsList
 * @returns
 */
function parseOpengraph(pageData, propsList) {
  const doc = new DOMParser().parseFromString(pageData.html, "text/html");
  const metas = doc.querySelectorAll("meta");
  const response = {};

  for (const meta of metas) {
    const prop = meta.getAttribute("property") || meta.getAttribute("name");
    const outputKey = prop && propsList[prop];

    if (outputKey) {
      response[outputKey] = meta.getAttribute("content") ?? "";
    }
  }

  return response;
}

/**
 * Creates the html
 *
 * @param {ReturnType<parseOpengraph>} opengraph
 * @returns {string}
 */
function createHtml(opengraph) {
  return Object.entries(opengraph)
    .map(
      ([key, value]) => `
      <div>
        <dt class="text-bold">${key}</dt>
        <dd class="text-regular">${value}</dd>
      </div>
    `,
    )
    .join("");
}
