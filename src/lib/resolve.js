const SCHEME = /^[a-zA-Z][a-zA-Z\d+\-.]*:/;

/**
 * Checks if a link needs to get resolved, then resolves it.
 *
 * @param {*} link - The link to resolve
 * @param {*} url - The url of the page
 * @returns
 */
export function resolve(link, url) {
  if (SCHEME.test(link)) {
    return new URL(link).href;
  }
  return new URL(link, url).href;
}
