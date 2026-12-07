/**
 * Output the data in the browser console
 *
 * @param {string} data - Data formatted
 */
const message = (data) => `
<script data-output='${data}'>
  try {
    console.dir(JSON.parse(document.currentScript.dataset.output), { depth: null });
  } catch (cause) {
    console.error('Failed to log data', cause);
  }
</script>
`

/**
 * Log the data in the browser console
 *
 * @this {{ env: Environment }}
 * @param {object} data - Data to format
 * @returns {string} HTML code to log the data in the browser console
 */
export function log(data) {
  const { env } = this

  const safe = env.getFilter('safe')
  const dump = env.getFilter('dump')

  const output = dump(data === undefined ? '' : data)
    ?.replaceAll('<', '\\u003c')
    .replaceAll('>', '\\u003e')
    .replaceAll('&', '\\u0026')
    .replaceAll("'", '\\u0027')

  return safe(message(output))
}

/**
 * @import { Environment } from 'nunjucks'
 */
