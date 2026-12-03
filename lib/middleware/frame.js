import { Router } from 'express'

import { getLocalPath } from '../utils/get-local-path.js'

export const frame = Router()

/**
 * Render the phone frame page at GET /frame?url=/path
 */
frame.get('/frame', (req, res) => {
  res.render('frame', { iframeSrc: getLocalPath(req.query.url) })
})
