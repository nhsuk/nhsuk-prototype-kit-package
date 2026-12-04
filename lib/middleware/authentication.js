import { createHash } from 'node:crypto'
import * as url from 'node:url'

import { Router } from 'express'

import { getLocalPath } from '../utils/get-local-path.js'
import { renderPageNotFound } from './render-page-not-found.js'

export const authentication = Router()

/**
 * Give the user some instructions on how to set a password
 */
authentication.use((req, res, next) => {
  const { PROTOTYPE_PASSWORD } = process.env

  if (!PROTOTYPE_PASSWORD) {
    const error = new Error(
      '<a href="https://prototype-kit.service-manual.nhs.uk/how-tos/publish-your-prototype-online">See guidance for setting a password</a>.'
    )

    error.name = 'Password not set'
    delete error.stack

    res.status(401) // Unauthorized

    return next(error)
  }

  next()
})

authentication.get('/prototype-admin/password', (req, res) => {
  const { errors, returnPage = '/' } = req.query

  res.render('password', {
    errors: errors ? [errors].flat() : [],
    returnPage
  })
})

authentication.post('/prototype-admin/password', (req, res) => {
  const { PROTOTYPE_PASSWORD } = process.env
  const { password, returnPage = '/' } = req.body

  if (password === PROTOTYPE_PASSWORD) {
    res.cookie('authentication', hashPassword(password), {
      maxAge: 1000 * 60 * 60 * 24 * 30, // 30 days
      sameSite: 'none', // Allows GET and POST requests from other domains
      httpOnly: true,
      secure: req.secure
    })

    res.redirect(getLocalPath(returnPage))
  } else {
    res.redirect(
      `/prototype-admin/password?errors=wrong-password&returnPage=${encodeURIComponent(returnPage)}`
    )
  }
})

authentication.all('/prototype-admin/password', renderPageNotFound)

authentication.use('/nhsuk-frontend/assets', (req, res, next) => {
  next('router')
})

authentication.get(
  [
    '/nhsuk-frontend/nhsuk-frontend.min.css',
    '/nhsuk-frontend/nhsuk-frontend.min.css.map',
    '/nhsuk-frontend/nhsuk-frontend.min.js',
    '/nhsuk-frontend/nhsuk-frontend.min.js.map',
    '/nhsuk-prototype-kit/javascripts/send-unchecked-checkboxes.js'
  ],
  (req, res, next) => next('router')
)

/**
 * Redirect the user to the password page, with the current page path set as
 * the returnPage in a query string so the user can be redirected back after
 * successfully entering a password
 */
authentication.use((req, res, next) => {
  const { PROTOTYPE_PASSWORD } = process.env

  if (
    !!PROTOTYPE_PASSWORD &&
    req.cookies.authentication === hashPassword(PROTOTYPE_PASSWORD)
  ) {
    return next()
  }

  res.redirect(
    url.format({
      pathname: '/prototype-admin/password',
      query: { returnPage: req.originalUrl }
    })
  )
})

/**
 * @type {Map<string, string>}
 */
const hashes = new Map()

/**
 * @param {string} password
 */
function hashPassword(password) {
  let hash = hashes.get(password)

  if (!hash) {
    hashes.set(password, createHash('sha256').update(password).digest('hex'))
  }

  return hashes.get(password)
}
