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

  const cards = parseHCards(pageData);
  const card = selectRepresentativeCard(cards, pageData.url);

  if (card == null) {
    div.innerHTML = `<p class="text-bold">${i18n.getMessage("hcardNotFound")}</p>`;
    return;
  }

  div.innerHTML = createHtml(card);
}

/**
 * Gets all the hcards on the page
 *
 * @param {{URL: string, HTML: string}} pageData
 * @returns {Array<Element>}
 */
function parseHCards(pageData) {
  const doc = new DOMParser().parseFromString(pageData.html, "text/html");
  return [
    ...doc.querySelectorAll(".h-card"),
    ...doc.querySelectorAll(".vcard"),
  ].map((el) => parseHCardElement(el, pageData.url));
}

function resolveUrl(raw, baseUrl) {
  if (!raw || !baseUrl) return raw || null;
  try {
    return new URL(raw, baseUrl).href;
  } catch {
    return raw;
  }
}

function getPropValue(el, prefix, baseUrl) {
  if (prefix === "u") {
    const raw =
      el.getAttribute("href") ||
      el.getAttribute("src") ||
      el.getAttribute("data") ||
      el.textContent?.trim();
    return resolveUrl(raw, baseUrl);
  }

  if (prefix === "dt") {
    return (
      el.getAttribute("datetime") ||
      el.getAttribute("title") ||
      el.textContent?.trim() ||
      null
    );
  }

  if (prefix === "e") {
    return el.innerHTML.trim();
  }

  return (
    el.getAttribute("title") ||
    el.getAttribute("alt") ||
    el.textContent?.trim() ||
    null
  );
}

function parseHCardElement(cardEl, baseUrl) {
  const dict = {};

  const isInsideNestedHCard = (el, rootCard) => {
    const parentCard = el.parentElement?.closest(".h-card");
    return Boolean(parentCard && parentCard !== rootCard);
  };

  const pushVal = (key, val) => {
    if (val === null || val === undefined || val === "") return;
    if (!(key in dict)) {
      dict[key] = val;
    } else if (Array.isArray(dict[key])) {
      if (!dict[key].includes(val)) dict[key].push(val);
    } else if (dict[key] !== val) {
      dict[key] = [dict[key], val];
    }
  };

  const candidates = cardEl.querySelectorAll("[class]");
  for (const el of candidates) {
    if (isInsideNestedHCard(el, cardEl)) continue;

    for (const cls of el.classList) {
      const match = cls.match(/^(p|u|dt|e)-([a-z0-9-]+)$/);
      if (!match) continue;
      const [, prefix, propName] = match;
      pushVal(propName, getPropValue(el, prefix, baseUrl));
    }
  }

  if (!dict.name) {
    if (cardEl.tagName === "IMG" && cardEl.getAttribute("alt")?.trim()) {
      pushVal("name", cardEl.getAttribute("alt").trim());
    } else if (cardEl.children.length === 1) {
      const onlyChild = cardEl.firstElementChild;
      if (
        onlyChild?.tagName === "IMG" &&
        onlyChild.getAttribute("alt")?.trim()
      ) {
        pushVal("name", onlyChild.getAttribute("alt").trim());
      }
    }
    if (!dict.name && cardEl.textContent?.trim()) {
      pushVal("name", cardEl.textContent.trim());
    }
  }

  if (!dict.url) {
    if (cardEl.tagName === "A" && cardEl.getAttribute("href")) {
      pushVal("url", resolveUrl(cardEl.getAttribute("href"), baseUrl));
    } else if (cardEl.children.length === 1) {
      const onlyChild = cardEl.firstElementChild;
      if (onlyChild?.tagName === "A" && onlyChild.getAttribute("href")) {
        pushVal("url", resolveUrl(onlyChild.getAttribute("href"), baseUrl));
      }
    }
  }

  return dict;
}

/**
 * Takes an array of hcards and returns the representative one
 *
 * @param {Array<Element>} cards - The hcards array
 * @param {String} url - URL of the current page
 * @returns {Element | null}
 */
function selectRepresentativeCard(cards, url) {
  if (!cards.length) return null;
  const targetUrl = resolveUrl(url, url);
  const toUrlList = (val) =>
    (Array.isArray(val) ? val : val ? [val] : []).map((u) =>
      resolveUrl(u, url),
    );

  const getCardUrls = (card) => [
    ...toUrlList(card.url),
    ...toUrlList(card.uid),
  ];

  if (targetUrl) {
    const direct = cards.find((card) => getCardUrls(card).includes(targetUrl));
    if (direct) return direct;
  }

  const eligibleCards = targetUrl
    ? cards.filter((card) => {
        const cardUrls = getCardUrls(card);
        return cardUrls.length === 0 || cardUrls.includes(targetUrl);
      })
    : cards;

  if (eligibleCards.length === 1) return eligibleCards[0];

  return null;
}

/**
 *
 * @param {Element} card - The representative hcard
 * @returns {string}
 */
function createHtml(card) {
  return Object.entries(card)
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
