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
  try {
    const rdap = await RDAPQuery(pageData.url);

    const events = parseEvents(rdap.registrar);
    const entities = parseEntities(rdap.registrar);

    html = createHtml(i18n, events, entities);
  } catch {
    html = `
      <p class="text-bold">${i18n.getMessage("rdapNotFound")}</p>
      `;
  }

  const div = await container.querySelector("#content-container");
  div.innerHTML = html;
}

/**
 * Queries the RDAP servers to get all the infos
 *
 * @param {string} url - The URL of the page to query
 * @returns {{registry: any, registrar: any | null}}
 */
async function RDAPQuery(url) {
  const hostname = url.hostname;
  const parts = hostname.split(".");
  const apexDomain = parts.length > 2 ? parts.slice(-2).join(".") : hostname;
  const tld = parts[parts.length - 1].toLowerCase();

  const bootstrapRes = await fetch("https://data.iana.org/rdap/dns.json");
  const bootstrap = await bootstrapRes.json();

  let rdapBaseUrl = null;
  for (const [tlds, urls] of bootstrap.services) {
    if (tlds.includes(tld)) {
      rdapBaseUrl = urls[0];
      break;
    }
  }

  if (!rdapBaseUrl) {
    throw new Error(`No RDAP server found for .${tld}`);
  }

  const cleanBase = rdapBaseUrl.replace(/\/$/, "");
  const registryRes = await fetch(`${cleanBase}/domain/${apexDomain}`);

  const registry = await registryRes.json();

  // look up registrar

  let self = "";
  let registrarLink = "";
  for (let i of registry.links) {
    if (i.rel == "self") {
      self = i.href;
    }
    if (i.rel == "related" && i.type == "application/rdap+json") {
      registrarLink = i.href;
    }

    if (self != "" && registrarLink != "") {
      break;
    }
  }

  if (registrarLink == self) {
    return { registry, registrar: null };
  }

  const registrarRes = await fetch(registrarLink);

  const registrar = await registrarRes.json();

  return { registry, registrar };
}

/**
 * Gets the events from a RDAP response
 *
 * @param {any} content - a RDAP response (do not send the registry + registrar pls)
 * @returns {Array<{ event: string | undefined, date: string }>} The events
 */
function parseEvents(content) {
  const events = Array.isArray(content?.events) ? content.events : [];
  let response = [];

  for (const i of events) {
    if (!i?.eventDate) continue;

    const date = new Date(i.eventDate);
    const formattedDate = new Intl.DateTimeFormat(undefined, {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    }).format(date);

    response.push({
      event: i.eventAction,
      date: formattedDate,
    });
  }

  return response;
}

/**
 * Gets the entities from a RDAP response
 *
 * @param {any} content - a RDAP response (do not send the registry + registrar pls)
 * @returns {Array} The entities
 */
function parseEntities(content) {
  let response = [];

  for (const entity of content.entities) {
    response.push({
      handle: entity.handle ?? null,
      roles: entity.roles ?? [],
      fields: parseVcards(entity.vcardArray),
    });
  }

  return response;
}

function parseVcards(vcardArray) {
  const TARGET_FIELDS = new Set([
    "fn",
    "email",
    "contact-uri",
    "org",
    "tel",
    "url",
  ]);

  const contact = {
    fn: null,
    email: null,
    contactUri: null,
    org: null,
    tel: null,
    url: null,
  };

  if (!Array.isArray(vcardArray) || vcardArray.length < 2) {
    return contact;
  }

  const properties = vcardArray[1];
  if (!Array.isArray(properties)) {
    return contact;
  }

  for (const prop of properties) {
    if (!Array.isArray(prop) || prop.length < 4) continue;

    const [rawName, params, , rawValue] = prop;
    const name = String(rawName).toLowerCase();

    if (!TARGET_FIELDS.has(name)) continue;

    let value = rawValue;
    if (name === "tel" && typeof value === "string") {
      value = value.replace(/^tel:/i, "");
    }

    if (contact[name] === null) {
      contact[name] = value;
    } else if (Array.isArray(contact[name])) {
      contact[name].push(value);
    } else {
      contact[name] = [contact[name], value];
    }

    if (
      name !== "contact-uri" &&
      params &&
      typeof params === "object" &&
      params["contact-uri"] &&
      !contact["contact-uri"]
    ) {
      contact["contactUri"] = params["contact-uri"];
    }
  }

  return contact;
}

/**
 *
 * @param {typeof browser.i18n} i18n
 * @param {ReturnType<parseEvents>} events
 * @param {ReturnType<parseEntities>} entities
 * @returns {string}
 */
function createHtml(i18n, events = [], entities = []) {
  return `
    <details class="section-box" open>
      <summary class="text-bold" style="font-size: 1.3rem">${i18n.getMessage("rdapEventsSection")}</summary>
      <div class="content" style="padding: 0 25px;">
        ${createEventsHTML(events, i18n)}
      </div>
    </details>

    <details class="section-box" open>
      <summary class="text-bold" style="font-size: 1.3rem">${i18n.getMessage("rdapEntitiesSection")}</summary>
      <div class="content" style="padding: 0 25px;">
        ${createEntitiesHTML(entities, i18n)}
      </div>
    </details>
  `.trim();
}

/**
 * Formats the events section on the html
 *
 * @param {ReturnType<parseEvents>} events
 * @param {typeof browser.i18n} i18n
 * @returns {string}
 */
function createEventsHTML(events, i18n) {
  if (events.length < 1) {
    return `
      <p style="margin: 5;" class="text-bold">${i18n.getMessage("rdapNoEvents")}</p>
    `;
  }

  return `
    <ul style="margin: 5px; padding: 0; list-style: none;">
      ${events
        .map(
          (event) => `
        <li style="display: flex; justify-content: space-between;">
          <p style="margin: 0;" class="text-bold">${event.event}</p>
          <p style="margin: 0;" class="text-regular">${event.date}</p>
        </li>
      `,
        )
        .join("")}
    </ul>
    `.trim();
}

/**
 * Formats the entities section on the html
 *
 * @param {ReturnType<parseEntities>} entities
 * @param {typeof browser.i18n} i18n
 * @returns {string}
 */
function createEntitiesHTML(entities, i18n) {
  if (entities.length < 1) {
    return `
      <p style="margin: 5;" class="text-bold">${i18n.getMessage("rdapNoEntities")}</p>
    `;
  }

  return `
    <ul style="margin: 5px; padding: 0; list-style: none;">
      ${entities
        .map(
          (entity) => `
        <details open>
          <summary class="text-bold">${entity.fields.fn}</summary>
          <div class="content" style="padding: 0 25px;">
            <ul style="margin: 4px 0; padding-left: 16px;">
            ${Object.entries(entity.fields || {})
              .map(([key, value]) => {
                const displayValue =
                  value === null || value === undefined
                    ? ""
                    : typeof value === "object"
                      ? JSON.stringify(value)
                      : value;
                return `<li><span class="text-bold">${key}</span>: ${displayValue}</li>`;
              })
              .join("")}
            </ul>
          </div>
        </details>
      `,
        )
        .join("")}
    </ul>
    `.trim();
}
