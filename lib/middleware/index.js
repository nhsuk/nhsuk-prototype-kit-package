import { join } from 'node:path'

import bodyParser from 'body-parser'
import cookieParser from 'cookie-parser'
import express from 'express'
import flash from 'express-flash'
import session from 'express-session'

import * as config from '../nhsuk-prototype-kit.config.js'
import { getSessionName } from '../utils/index.js'
import { authentication } from './authentication.js'
import { autoRoutes } from './auto-routes.js'
import { autoStoreData } from './auto-store-data.js'
import { checkRoutes } from './check-routes.js'
import { frame } from './frame.js'
import { productionHeaders } from './production-headers.js'
import { redirectPostToGet } from './redirect-post-to-get.js'
import { renderErrorPage } from './render-error-page.js'
import { renderPageNotFound } from './render-page-not-found.js'
import { resetSessionData } from './reset-session-data.js'
import { setCurrentPageInLocals } from './set-current-page-in-locals.js'
import {
  setSessionData,
  setSessionDataDefaults
} from './set-session-data-defaults.js'

export {
  authentication,
  autoRoutes,
  autoStoreData,
  checkRoutes,
  frame,
  productionHeaders,
  redirectPostToGet,
  renderErrorPage,
  renderPageNotFound,
  resetSessionData,
  setCurrentPageInLocals,
  setSessionData,
  setSessionDataDefaults
}

const SESSION_COOKIE_MAX_AGE = 1000 * 60 * 60 * 4 // 4 hours

/**
 * Configure locals middleware
 *
 * @param {Options} options
 */
export function configureLocals(options) {
  const { app, serviceName } = options

  app.use(setCurrentPageInLocals)
  app.use((req, res, next) => {
    res.locals.nhsukFrontendVersion = config.nhsukFrontendVersion
    res.locals.prototypeKitVersion = config.prototypeKitVersion
    res.locals.serviceName = serviceName
    next()
  })
}

/**
 * Configure static assets middleware
 *
 * @param {Options} options
 */
export function configureStatic(options) {
  const { app } = options

  // Use assets from NHS.UK frontend
  app.use(
    '/nhsuk-frontend',
    express.static(join(config.nhsukFrontendPath, 'dist/nhsuk')),
    renderPageNotFound
  )

  // Use scripts from lib
  app.use(
    '/nhsuk-prototype-kit/javascripts',
    express.static(join(config.prototypeKitPath, 'lib/javascripts')),
    renderPageNotFound
  )

  // Use frame tool assets from lib
  app.use(
    '/nhsuk-prototype-kit/frame',
    express.static(join(config.prototypeKitPath, 'lib/frame')),
    renderPageNotFound
  )

  // Use assets and images from public, with app fallback
  app.use('/', express.static('public'))
  app.use('/assets', express.static('app/assets'))
  app.use('/images', express.static('app/images'))
}

/**
 * Configure session middleware
 *
 * @param {Options} options
 */
export function configureSession(options) {
  const { app, serviceName } = options
  const sessionName = getSessionName(serviceName)

  app.use(
    options.session ??
      session({
        secret: sessionName,
        name: sessionName,
        resave: false,
        saveUninitialized: true,
        cookie: {
          maxAge: SESSION_COOKIE_MAX_AGE
        }
      })
  )
}

/**
 * Configure all the middleware, including
 * some external middleware such as body-parser,
 * cookie-parser and express-session.
 *
 * @param {Options} options
 */
export function configure(options) {
  const { NODE_ENV, PROTOTYPE_PASSWORD } = process.env

  const { app } = options

  // Configure core middleware
  app.use(cookieParser())

  // Add body-parser for parsing data sent in forms
  // Size and parameter limits have been increased from the
  // defaults to enable longer forms if needed.
  app.use(
    bodyParser.urlencoded({
      extended: true,
      limit: '2mb',
      parameterLimit: 10000
    })
  )

  // Configure locals
  configureLocals(options)

  // Add production-specific middleware
  if (NODE_ENV === 'production') {
    app.use(productionHeaders)
  }

  // Check for unsafe paths before any routing
  app.use(checkRoutes)

  // Add password authentication middleware
  if (NODE_ENV === 'production' || PROTOTYPE_PASSWORD) {
    app.use(authentication)
  }

  // Configure static assets
  configureStatic(options)

  // Configure session
  configureSession(options)

  // Use flash
  app.use(flash())

  // Add session data middleware
  app.use(resetSessionData)
  app.use(setSessionData(options.sessionDataDefaults))

  // Set any other locals
  if (options.locals) {
    app.use(options.locals)
  }

  app.use(autoStoreData)

  // Use custom routes
  if (options.routes) {
    app.use(options.routes)
  }

  app.use(redirectPostToGet)

  // Phone frame – must come before autoRoutes
  app.use(frame)

  // Auto-routes – this must come after custom routes
  app.use(autoRoutes)

  // Page not found - this must come last
  app.use(renderPageNotFound, renderErrorPage)
}

/**
 * @import { Options } from '../nhsuk-prototype-kit.js'
 */
