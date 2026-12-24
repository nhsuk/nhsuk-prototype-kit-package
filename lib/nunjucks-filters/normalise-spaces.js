/**
 * Reduce successive spaces to a single space
 *
 * @example
 * ```njk
 * {{ "sw1a  1aa" | normaliseSpaces }}
 * ```
 * @param {string} value - String to normalise
 * @returns {string} String with successive spaces reduced to one
 */
export function normaliseSpaces(value) {
  return value.replace(/ {2,}/g, ' ')
}
