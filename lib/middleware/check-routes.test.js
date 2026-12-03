import assert from 'node:assert/strict'
import { once } from 'node:events'
import http from 'node:http'
import { join } from 'node:path'
import { beforeEach, describe, it } from 'node:test'

import request from 'supertest'

import * as expressSettings from '../express-settings/index.js'
import { prototypeKitPath } from '../nhsuk-prototype-kit.config.js'
import { normaliseOptions } from '../utils/index.js'
import { autoRoutes } from './auto-routes.js'
import { checkRoutes } from './check-routes.js'

describe('checkRoutes', () => {
  let /** @type {Server} */ server
  let /** @type {Express} */ app

  beforeEach(() => {
    const options = normaliseOptions({
      viewsPath: [join(prototypeKitPath, 'lib/middleware/fixtures/views')]
    })

    server = http.createServer(options.app)
    app = expressSettings.setAll(options.app, options)

    // Add the checkRoutes middleware
    app.use(checkRoutes)
  })

  describe('safe paths', () => {
    beforeEach(() => {
      app.use((req, res) => {
        res.send('OK')
      })
    })

    for (const path of [
      '/',
      '/simple',
      '/nested/',
      '/nested/page.html',
      '/with%20spaces',
      '/nhsuk-frontend/assets/images/favicon.svg'
    ]) {
      it(`should call next() for ${path}`, async () => {
        const response = await request(server).get(path)
        assert.equal(response.status, 200)
        assert.equal(response.text, 'OK')
      })
    }
  })

  describe('unsafe paths', () => {
    beforeEach(() => {
      app.use((req, res) => {
        res.send('OK')
      })
    })

    for (const path of [
      '/nested/../simple',
      '/nested/./simple',
      '/nhsuk-frontend/assets/../../simple',
      '/nhsuk-frontend/assets/%2e%2e/%2e%2e/simple',
      '/nhsuk-frontend/assets/%2E%2E/%2E%2E/simple',
      '/nhsuk-frontend/assets/..%2f..%2fsimple',
      '/nhsuk-frontend/assets/..%5c..%5csimple',
      `/${'%2e%2e/'.repeat(8)}file/that/doesnt/exist/readme.txt`,
      '/simple%00.html',
      '/%E0%A4%A'
    ]) {
      it(`should show page not found for ${path}`, async () => {
        const response = await request(server).get(path)
        assert.equal(response.status, 404)
        assert.equal(response.text, 'Page not found\n')
      })
    }

    it('should show page not found for raw backslashes', async () => {
      server.listen(0)

      await once(server, 'listening')

      try {
        const { port } = /** @type {AddressInfo} */ (server.address())
        const [response] = /** @type {[IncomingMessage]} */ (
          await once(
            http.get({ port, path: '/nhsuk-frontend/assets/..\\..\\simple' }),
            'response'
          )
        )

        let text = ''

        for await (const chunk of response.setEncoding('utf8')) {
          text += chunk
        }

        assert.equal(response.statusCode, 404)
        assert.equal(text, 'Page not found\n')
      } finally {
        server.close()
      }
    })
  })

  describe('with autoRoutes', () => {
    beforeEach(() => {
      // Add the autoRoutes middleware
      app.use(autoRoutes)

      // Add 404 handler
      app.use((req, res) => {
        res.status(404).send('Not found')
      })
    })

    it('should render views', async () => {
      const response = await request(server).get('/simple')
      assert.equal(response.status, 200)
      assert.equal(response.text, 'Simple test page\n')
    })

    for (const path of [
      '/../outside-views',
      '/nested/../../outside-views.html'
    ]) {
      it(`should not render templates outside views for ${path}`, async () => {
        const response = await request(server).get(path)
        assert.equal(response.status, 404)
        assert.equal(response.text, 'Page not found\n')
      })
    }
  })
})

/**
 * @import { IncomingMessage, Server } from 'node:http'
 * @import { AddressInfo } from 'node:net'
 * @import { Express } from 'express'
 */
