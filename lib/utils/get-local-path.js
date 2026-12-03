// Placeholder origin, only used to resolve and compare relative URLs
const BASE_URL = 'http://localhost'

/**
 * Get local path from user input
 *
 * Only allow same-origin paths (a prefix check isn't enough, as
 * browsers treat `\` as `/` and strip tabs and newlines)
 *
 * @param {unknown} value - URL or pathname
 * @param {string} [fallback] - Path to use when value is not a local path
 */
export function getLocalPath(value, fallback = '/') {
  if (
    typeof value !== 'string' ||
    !value.startsWith('/') ||
    !URL.canParse(value, BASE_URL)
  ) {
    return fallback
  }

  const { origin, pathname, search, hash } = new URL(value, BASE_URL)
  return origin === BASE_URL ? pathname + search + hash : '/'
}
