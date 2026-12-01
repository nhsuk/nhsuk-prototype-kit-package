/**
 * @param {Request} req
 * @param {Response} res
 * @param {NextFunction} next
 */
export function resetSessionData(req, res, next) {
  const returnPage = getReturnPage(req)

  if (req.method === 'GET' && req.path === '/prototype-admin/reset') {
    return res.render('reset', {
      returnPage
    })
  }

  if (req.path === '/prototype-admin/reset-session-data') {
    if (!req.session.regenerate) {
      delete req.session.data

      return res.render('reset-done', {
        returnPage
      })
    }

    return req.session.regenerate((error) => {
      if (error) {
        return next(error)
      }

      req.session.save((error) => {
        if (error) {
          return next(error)
        }

        res.render('reset-done', {
          returnPage
        })
      })
    })
  }

  next()
}

/**
 * Get return page from body or query
 *
 * @param {Request} req
 */
function getReturnPage(req) {
  const { returnPage } = req.body ?? req.query

  // Allow local paths only
  if (typeof returnPage === 'string' && returnPage.startsWith('/')) {
    return returnPage
  }

  return '/'
}

/**
 * @import { NextFunction, Request, Response } from 'express'
 */
