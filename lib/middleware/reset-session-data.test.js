import assert from 'node:assert/strict'
import { join } from 'node:path'
import { beforeEach, describe, it } from 'node:test'

import bodyParser from 'body-parser'
import request from 'supertest'

import * as expressSettings from '../express-settings/index.js'
import { prototypeKitPath } from '../nhsuk-prototype-kit.config.js'
import { normaliseOptions } from '../utils/index.js'
import { resetSessionData } from './reset-session-data.js'

import { configureSession } from './index.js'

describe('resetSessionData middleware', () => {
  let /** @type {Express} */ app

  beforeEach(() => {
    const options = normaliseOptions({
      viewsPath: [join(prototypeKitPath, 'lib/middleware/fixtures/views')],
      serviceName: 'Test Service'
    })

    app = expressSettings.setAll(options.app, options)

    app.use(bodyParser.urlencoded({ extended: false }))

    // Configure session
    configureSession(options)

    // Add session data middleware
    app.use(resetSessionData)

    // Add a simple route that returns OK if reset session data passes
    app.use((req, res) => {
      res.send('OK')
    })
  })

  describe('GET /prototype-admin/reset', () => {
    it('should render the reset view with returnPage from query', async () => {
      const response = await request(app)
        .get('/prototype-admin/reset')
        .query({ returnPage: '/custom-page' })

      assert.equal(response.status, 200)
      assert.ok(response.text.includes('Reset data'))
      assert.ok(response.text.includes('value="/custom-page"'))
    })

    it('should use "/" as default returnPage when not provided', async () => {
      const response = await request(app).get('/prototype-admin/reset')

      assert.equal(response.status, 200)
      assert.ok(response.text.includes('value="/"'))
    })

    it('should not call next()', async () => {
      const response = await request(app)
        .get('/prototype-admin/reset')
        .query({ returnPage: '/custom-page' })

      assert.equal(response.status, 200)
      assert.ok(response.text.includes('Reset data'))
      assert.notEqual(response.text, 'OK')
    })
  })

  describe('POST /prototype-admin/reset-session-data', () => {
    it('should reset session data and render reset-done view', async () => {
      const response = await request(app)
        .post('/prototype-admin/reset-session-data')
        .type('form')
        .send({ returnPage: '/dashboard' })

      assert.equal(response.status, 200)
      assert.ok(response.text.includes('Data reset'))
      assert.ok(response.text.includes('href="/dashboard"'))
    })

    it('should use "/" as default when returnPage not provided', async () => {
      const response = await request(app)
        .post('/prototype-admin/reset-session-data')
        .type('form')
        .send({})

      assert.ok(response.text.includes('href="/"'))
    })

    it('should reject returnPage that does not start with "/"', async () => {
      const response = await request(app)
        .post('/prototype-admin/reset-session-data')
        .type('form')
        .send({ returnPage: 'https://malicious.com' })

      assert.ok(!response.text.includes('malicious.com'))
      assert.ok(response.text.includes('href="/"'))
    })

    it('should reject returnPage without leading slash', async () => {
      const response = await request(app)
        .post('/prototype-admin/reset-session-data')
        .type('form')
        .send({ returnPage: 'relative-path' })

      assert.ok(!response.text.includes('relative-path'))
      assert.ok(response.text.includes('href="/"'))
    })

    it('should accept valid local path with query string', async () => {
      const response = await request(app)
        .post('/prototype-admin/reset-session-data')
        .type('form')
        .send({ returnPage: '/page?foo=bar' })

      assert.ok(response.text.includes('href="/page?foo=bar"'))
    })

    it('should clear existing session data', async () => {
      let response = await request(app)
        .get('/prototype-admin/reset')
        .query({ returnPage: '/' })

      response = await request(app)
        .post('/prototype-admin/reset-session-data')
        .set('Cookie', response.headers['set-cookie'][0].split(';')[0])
        .type('form')
        .send({})

      assert.equal(response.status, 200)
      assert.ok(response.text.includes('Data reset'))
    })

    it('should not call next()', async () => {
      const response = await request(app)
        .post('/prototype-admin/reset-session-data')
        .type('form')
        .send({})

      assert.equal(response.status, 200)
      assert.ok(response.text.includes('Data reset'))
      assert.notEqual(response.text, 'OK')
    })
  })

  describe('other routes', () => {
    it('should call next()', async () => {
      const response = await request(app).get('/some-other-page')

      assert.equal(response.text, 'OK')
    })
  })

  describe('reset-session-data endpoint behavior', () => {
    it('should reset session on GET request to reset-session-data path', async () => {
      const response = await request(app).get(
        '/prototype-admin/reset-session-data'
      )

      assert.equal(response.status, 200)
      assert.ok(response.text.includes('href="/" class="nhsuk-link"'))
    })
  })
})

/**
 * @import { Express } from 'express'
 */
