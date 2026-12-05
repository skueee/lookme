export function init(container, pageData) {
  rdap = RDAPQuery(pageData.url)


}

async function RDAPQuery(url) {
  const hostname = url.hostname
  const parts = hostname.split('.');
  const apexDomain = parts.length > 2 ? parts.slice(-2).join('.') : hostname;
  const tld = parts[parts.length - 1].toLowerCase();

  const bootstrapRes = await fetch('https://data.iana.org/rdap/dns.json');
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

  const cleanBase = rdapBaseUrl.replace(/\/$/, '');
  const registryRes = await fetch(`${cleanBase}/domain/${apexDomain}`);

  const registry = await registryRes.json();


  // look up registrar

  let self = ""
  let registrarLink = ""
  for (let i of registry.links) {
    if (i.rel == "self") {
      self = i.href
    }
    if (i.rel == "related" && i.type == "application/rdap+json") {
      registrarLink = i.href
    }

    if (self != "" && registrarLink != "") {
      break
    }
  }

  if (registrarLink == self) {
    return { registry, registrar: null }
  }

  const registrarRes = await fetch(registrarLink);

  const registrar = await registrarRes.json();

  return { registry, registrar }
}
