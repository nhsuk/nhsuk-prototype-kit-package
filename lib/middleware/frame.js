import { Router } from 'express'

// Placeholder origin, only used to resolve and compare relative URLs
const BASE_URL = 'http://localhost'

export const frame = Router()

/**
 * Render the phone frame page at GET /frame?url=/path
 */
frame.get('/frame', (req, res) => {
  res.render('frame', { iframeSrc: getIframeSrc(req.query.url) })
})

/**
 * Only allow same-origin paths (a prefix check isn't enough, as
 * browsers treat `\` as `/` and strip tabs and newlines)
 *
 * @param {unknown} url
 */
function getIframeSrc(url) {
  if (typeof url !== 'string' || !url.startsWith('/')) return '/'
  if (!URL.canParse(url, BASE_URL)) return '/'

  const { origin, pathname, search, hash } = new URL(url, BASE_URL)
  return origin === BASE_URL ? pathname + search + hash : '/'
}
