import { posix } from 'node:path'

import { renderPageNotFound } from './render-page-not-found.js'

/**
 * Show page not found for unsafe paths
 *
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
export function checkRoutes(req, res, next) {
  let path

  try {
    path = decodeURIComponent(req.path)
  } catch {
    return renderPageNotFound(req, res)
  }

  if (
    // Handle paths with encoded null byte
    // e.g. `secret.njk` via `secret.njk%00.html`
    path.includes('\0') ||
    // Handle `/nhsuk-frontend/assets/..\..\`
    path.includes('\\') ||
    // Handle `/nhsuk-frontend/assets/../../`
    posix.normalize(path) !== path
  ) {
    return renderPageNotFound(req, res)
  }

  next()
}

/**
 * @import { NextFunction, Request, Response } from 'express'
 */
