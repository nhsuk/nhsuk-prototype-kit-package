import { Router } from 'express'

export const resetSessionData = Router()

resetSessionData.get('/prototype-admin/reset', (req, res) => {
  const returnPage = getReturnPage(req)

  res.render('reset', {
    returnPage
  })
})

resetSessionData.all(
  '/prototype-admin/reset-session-data',
  (req, res, next) => {
    const returnPage = getReturnPage(req)

    if (!req.session.regenerate) {
      delete req.session.data

      return res.render('reset-done', {
        returnPage
      })
    }

    req.session.regenerate((error) => {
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
)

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
 * @import { Request } from 'express'
 */
