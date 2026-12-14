import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import http from 'node:http'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, it } from 'node:test'

import bodyParser from 'body-parser'
import cookieParser from 'cookie-parser'
import request from 'supertest'

import * as expressSettings from '../express-settings/index.js'
import * as config from '../nhsuk-prototype-kit.config.js'
import { normaliseOptions } from '../utils/index.js'
import { authentication } from './authentication.js'
import { autoRoutes } from './auto-routes.js'

import { configureStatic } from './index.js'

describe('authentication', () => {
  let /** @type {Server} */ server
  let /** @type {Express} */ app

  beforeEach(() => {
    const options = normaliseOptions({
      viewsPath: [
        join(config.prototypeKitPath, 'lib/middleware/fixtures/views')
      ]
    })

    app = expressSettings.setAll(options.app, options)

    app.use(cookieParser())
    app.use(bodyParser.urlencoded({ extended: false }))
    app.use(authentication)

    // Configure static assets
    configureStatic(options)

    // Add custom routes that match paths allowed without a password
    app.all(
      [
        '/prototype-admin/password',
        '/nhsuk-frontend/assets/custom-route',
        '/nhsuk-frontend/nhsuk-frontend.min.css/'
      ],
      (req, res) => res.send('Custom route')
    )

    // Add the autoRoutes middleware
    app.use(autoRoutes)

    // Add 404 handler
    app.use((req, res) => {
      res.status(404).send('Not found')
    })

    server = http.createServer(app)
  })

  afterEach(() => {
    delete process.env.PROTOTYPE_PASSWORD
  })

  describe('when no password is set', () => {
    it('should show an error and a link to the online guidance', async () => {
      const response = await request(server).get('/')

      assert.equal(response.statusCode, 401)
      assert.ok(response.text.includes('Password not set'))
      assert.ok(
        response.text.includes(
          'https://prototype-kit.service-manual.nhs.uk/how-tos/publish-your-prototype-online'
        )
      )
    })
  })

  describe('when password is set', () => {
    beforeEach(() => {
      process.env.PROTOTYPE_PASSWORD = 'testpassword'
    })

    describe('accessing allowed paths', () => {
      it('should allow access to /prototype-admin/password', async () => {
        const response = await request(server).get('/prototype-admin/password')

        assert.equal(response.statusCode, 200)
        assert(response.text.includes('Enter password'))
      })

      it('should render password page with error parameter', async () => {
        const response = await request(server).get(
          '/prototype-admin/password?errors=wrong-password&returnPage=%2Ftest'
        )

        assert.equal(response.statusCode, 200)
        assert(response.text.includes('The password is not correct'))
      })

      it('should allow access to /nhsuk-frontend/nhsuk-frontend.min.css', async () => {
        const response = await request(server).get(
          '/nhsuk-frontend/nhsuk-frontend.min.css'
        )

        assert.equal(response.statusCode, 200)
      })

      it('should allow access to /nhsuk-frontend/nhsuk-frontend.min.css.map', async () => {
        const response = await request(server).get(
          '/nhsuk-frontend/nhsuk-frontend.min.css.map'
        )

        assert.equal(response.statusCode, 200)
      })

      it('should allow access to /nhsuk-frontend/nhsuk-frontend.min.js', async () => {
        const response = await request(server).get(
          '/nhsuk-frontend/nhsuk-frontend.min.js'
        )

        assert.equal(response.statusCode, 200)
      })

      it('should allow access to NHS.UK frontend assets', async () => {
        const response = await request(server).get(
          '/nhsuk-frontend/assets/images/favicon.ico'
        )

        assert.equal(response.statusCode, 200)
      })

      it('should allow access to other NHS.UK frontend assets', async () => {
        const response = await request(server).get(
          '/nhsuk-frontend/assets/images/favicon.svg'
        )

        assert.equal(response.statusCode, 200)
      })

      it('should allow access to /nhsuk-prototype-kit/javascripts/send-unchecked-checkboxes.js', async () => {
        const response = await request(server).get(
          '/nhsuk-prototype-kit/javascripts/send-unchecked-checkboxes.js'
        )

        assert.equal(response.statusCode, 200)
      })
    })

    describe('with valid authentication cookie', () => {
      let /** @type {string} */ authCookie

      beforeEach(() => {
        // Hash of 'testpassword' using SHA256
        authCookie = createHash('sha256').update('testpassword').digest('hex')
      })

      it('should allow access to protected pages', async () => {
        const response = await request(server)
          .get('/simple')
          .set('Cookie', `authentication=${authCookie}`)

        assert.equal(response.statusCode, 200)
        assert.equal(response.text, 'Simple test page\n')
      })

      it('should allow access to root path', async () => {
        const response = await request(server)
          .get('/')
          .set('Cookie', `authentication=${authCookie}`)

        assert.equal(response.statusCode, 200)
        assert.equal(response.text, 'Test index page\n')
      })
    })

    describe('without valid authentication cookie', () => {
      it('should redirect to password page', async () => {
        const response = await request(server).get('/some-protected-page')

        assert.equal(response.statusCode, 302)
        assert.ok(response.headers.location)
        assert.ok(
          response.headers.location.startsWith('/prototype-admin/password')
        )
      })

      it('should redirect static files not allowed to password page', async () => {
        const response = await request(server).get(
          '/nhsuk-frontend/not-nhsuk-frontend.js'
        )

        assert.equal(response.statusCode, 302)
        assert.ok(
          response.headers.location.startsWith('/prototype-admin/password')
        )
      })

      it('should redirect frame tool assets to password page', async () => {
        const response = await request(server).get(
          '/nhsuk-prototype-kit/frame/frame.js'
        )

        assert.equal(response.statusCode, 302)
        assert.ok(
          response.headers.location.startsWith('/prototype-admin/password')
        )
      })

      it('should include returnPage in redirect', async () => {
        const response = await request(server).get('/some-protected-page')

        assert.equal(response.statusCode, 302)
        assert.ok(
          response.headers.location.includes(
            'returnPage=%2Fsome-protected-page'
          )
        )
      })

      it('should preserve query parameters in returnPage', async () => {
        const response = await request(server).get('/some-page?foo=bar&baz=qux')

        assert.equal(response.statusCode, 302)
        // Query params are encoded in the returnPage parameter
        assert.ok(response.headers.location.includes('returnPage='))
        // The returnPage should contain the encoded query string
        const decodedUrl = decodeURIComponent(response.headers.location)
        assert.ok(decodedUrl.includes('foo=bar'))
        assert.ok(decodedUrl.includes('baz=qux'))
      })

      it('should show 404 for missing NHS.UK frontend assets', async () => {
        const response = await request(server).get(
          '/nhsuk-frontend/assets/custom-route'
        )

        assert.equal(response.statusCode, 404)
        assert.equal(response.text, 'Page not found\n')
      })

      it('should show 404 for other methods to /prototype-admin/password', async () => {
        const response = await request(server).put('/prototype-admin/password')

        assert.equal(response.statusCode, 404)
        assert.equal(response.text, 'Page not found\n')
      })

      it('should redirect root path to password page', async () => {
        const response = await request(server).get('/')

        assert.equal(response.statusCode, 302)
        assert.ok(
          response.headers.location.startsWith('/prototype-admin/password')
        )
      })
    })

    describe('with invalid authentication cookie', () => {
      it('should redirect to password page', async () => {
        const response = await request(server)
          .get('/some-protected-page')
          .set('Cookie', 'authentication=invalidhash')

        assert.equal(response.statusCode, 302)
        assert.ok(
          response.headers.location.startsWith('/prototype-admin/password')
        )
      })
    })

    describe('submitting password', () => {
      it('should set cookie and redirect on correct password', async () => {
        const response = await request(server)
          .post('/prototype-admin/password')
          .type('form')
          .send({ password: 'testpassword', returnPage: '/dashboard' })

        assert.equal(response.statusCode, 302)
        assert.equal(response.headers.location, '/dashboard')
        assert.ok(response.headers['set-cookie'])
        assert.ok(response.headers['set-cookie'][0].includes('authentication='))
      })

      it('should redirect back to password page with error on wrong password', async () => {
        const response = await request(server)
          .post('/prototype-admin/password')
          .type('form')
          .send({ password: 'wrongpassword', returnPage: '/dashboard' })

        assert.equal(response.statusCode, 302)
        assert.ok(response.headers.location.includes('errors=wrong-password'))
        assert.ok(response.headers.location.includes('returnPage=%2Fdashboard'))
      })

      it('should redirect to / when returnPage is not provided', async () => {
        const response = await request(server)
          .post('/prototype-admin/password')
          .type('form')
          .send({ password: 'testpassword' })

        assert.equal(response.statusCode, 302)
        assert.equal(response.headers.location, '/')
      })
    })
  })
})

/**
 * @import { Server } from 'node:http'
 * @import { Express } from 'express'
 */
