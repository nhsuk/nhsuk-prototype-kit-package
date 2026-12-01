/**
 * Constants for template rendering
 */
const TEMPLATE_NOT_FOUND_ERROR_PREFIX = 'template not found'
const HTML_CONTENT_TYPE = 'text/html; charset=utf-8'

/**
 * Check if an error is a "template not found" error from the rendering engine
 *
 * @param {Error | null} [error] - The error object from the template renderer
 * @returns {boolean} True if the error indicates template was not found
 */
export function isTemplateNotFoundError(error) {
  return error?.message?.startsWith(TEMPLATE_NOT_FOUND_ERROR_PREFIX) ?? false
}

/**
 * Send the rendered HTML to the client with appropriate headers
 *
 * @param {Response} res - Express response object
 * @param {string} html - The rendered HTML content
 */
function sendHtmlResponse(res, html) {
  res.set('Content-Type', HTML_CONTENT_TYPE)
  res.end(html)
}

/**
 * Attempt to render a template at the given path
 *
 * @param {string} templatePath - Path to the template to render
 * @param {Response} res - Express response object
 * @param {NextFunction} next - Express next function
 */
function attemptRender(templatePath, res, next) {
  res.render(templatePath, undefined, (error, html) => {
    if (!error) {
      // Template rendered successfully
      sendHtmlResponse(res, html)
      return
    }

    if (!isTemplateNotFoundError(error)) {
      // Not a "template not found" error - pass to next error handler
      next(error)
      return
    }

    // Neither the direct path nor the /index path exists - call next()
    next()
  })
}

/**
 * Express middleware to automatically route requests to template files
 *
 * Tries to match a request to a template. For example, a request for /test
 * will look for test.html, and if not found, test/index.html
 *
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
export function autoRoutes(req, res, next) {
  const templatePath = req.path.replace(/^\//, '') // Remove leading slash

  // Default to 'index' for root path
  attemptRender(templatePath || 'index', res, next)
}

/**
 * @import { NextFunction, Request, Response } from 'express'
 */
