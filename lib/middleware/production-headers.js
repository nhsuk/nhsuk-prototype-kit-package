/**
 * This Express middleware function sets some
 * HTTP headers which should only be set in deployed
 * environments
 *
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
export function productionHeaders(req, res, next) {
  if (!req.get('X-Forwarded-Proto')) {
    return next()
  }

  // Redirect HTTP requests to HTTPS
  if (!req.secure) {
    return res.redirect(302, `https://${req.get('Host')}${req.url}`)
  }

  // Set Strict-Transport-Security header to
  // ensure that browsers only use HTTPS
  res.setHeader(
    'Strict-Transport-Security',
    'max-age=31536000; includeSubDomains; preload'
  )

  // Set content security policy to upgrade
  // all HTTP requests to HTTPS
  res.setHeader('Content-Security-Policy', 'upgrade-insecure-requests')

  next()
}

/**
 * @import { NextFunction, Request, Response } from 'express'
 */
