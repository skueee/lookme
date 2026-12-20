const extAPI = globalThis.browser || globalThis.chrome;
const i18n = extAPI.i18n;

document.addEventListener("DOMContentLoaded", async () => {
  const container = document.getElementById("content-container");
  const tabButtons = document.querySelectorAll(".tab-btn");

  const pageData = await getCurrentPageData();

  if (await isOnMobile()) {
    document.documentElement.classList.add("ff-mobile");
  }

  /** Loads a tab on click and calls it's init function */
  async function loadTab(tabName) {
    try {
      const htmlPath = `src/tabs/${tabName}/${tabName}.html`;
      const jsPath = `src/tabs/${tabName}/${tabName}.js`;

      const url = extAPI.runtime.getURL(htmlPath);

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const html = await response.text();

      container.innerHTML = localizeTab(html); // Takes the html and localizes it before showing it

      const tabModule = await import(extAPI.runtime.getURL(jsPath));

      tabModule.init?.(container, pageData, i18n); // Calls the tab logic thing
    } catch (error) {
      console.error(error);
      container.innerHTML = `<p>${error.name}: ${error.message}</p>`;
    }
  }

  /** Gets page data for the tabs to use */
  async function getCurrentPageData() {
    const tabs = await extAPI.tabs.query({ active: true, currentWindow: true });
    const tab = tabs[0];

    if (!tab?.id) return { url: "", html: "" };

    try {
      const results = await extAPI.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => document.documentElement.outerHTML,
      });

      return {
        url: new URL(tab.url) || "",
        html: results?.[0]?.result || "",
      };
    } catch {
      return {
        url: new URL(tab.url) || null,
        html: "Unable to retrieve page HTML due to browser restrictions.",
      };
    }
  }

  // Handle tab clicks
  tabButtons.forEach((button) => {
    button.addEventListener("click", (e) => {
      tabButtons.forEach((btn) => btn.classList.remove("active"));
      e.target.classList.add("active");

      const tabName = e.target.getAttribute("data-tab");
      loadTab(tabName);
    });
  });

  loadTab("rdap");
});

/**
 * Take html of a tab and localizes each string that is surrounded by {}
 *
 * For example, this would be localized using the veryCoolString string in the locale: `{veryCoolString}`
 */
function localizeTab(html) {
  if (!i18n?.getMessage) return html;

  return html.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key) => {
    const translated = i18n.getMessage(key);
    return translated || match;
  });
}

async function isOnMobile() {
  const info = await extAPI.runtime.getPlatformInfo();
  return info.os === "android" || info.os === "ios";
}
