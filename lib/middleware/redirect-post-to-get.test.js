import assert from 'node:assert/strict'
import http from 'node:http'
import { beforeEach, describe, it } from 'node:test'

import request from 'supertest'

import * as expressSettings from '../express-settings/index.js'
import { normaliseOptions } from '../utils/index.js'
import { redirectPostToGet } from './redirect-post-to-get.js'

describe('redirectPostToGet', () => {
  let /** @type {Server} */ server
  let /** @type {Express} */ app

  beforeEach(() => {
    const options = normaliseOptions()

    app = expressSettings.setAll(options.app, options)
    app.use(redirectPostToGet)

    // Add a simple route that returns OK if redirect POST to GET passes
    app.use((req, res) => {
      res.send('OK')
    })

    server = http.createServer(app)
  })

  it('redirects a POST request to a GET request', async () => {
    const response = await request(server).post('/form-handler')

    assert.equal(response.status, 302)
    assert.ok(response.headers.location)
    assert.equal(response.headers.location, '/form-handler')
  })

  it('does not redirect a GET request', async () => {
    const response = await request(server).get('/page')

    assert.equal(response.status, 200)
    assert.equal(response.text, 'OK')
  })

  it('preserves query string when redirecting a POST', async () => {
    const response = await request(server).post('/form-handler?test=true')

    assert.equal(response.headers.location, '/form-handler?test=true')
  })

  it('preserves a nested query string when redirecting a POST', async () => {
    const response = await request(server).post(
      '/form-handler?filter[status]=active'
    )

    assert.equal(
      response.headers.location,
      '/form-handler?filter[status]=active'
    )
  })
})

/**
 * @import { Server } from 'node:http'
 * @import { Express } from 'express'
 */
