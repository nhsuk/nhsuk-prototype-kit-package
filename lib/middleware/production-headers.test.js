import assert from 'node:assert/strict'
import http from 'node:http'
import { beforeEach, describe, it } from 'node:test'

import express from 'express'
import request from 'supertest'

import { setTrustProxy } from '../express-settings/index.js'
import { productionHeaders } from './production-headers.js'

describe('productionHeaders', () => {
  let /** @type {Server} */ server
  let /** @type {Express} */ app

  beforeEach(() => {
    app = setTrustProxy(express())

    app.use(productionHeaders)

    // Add a simple route that returns OK if production headers passes
    app.get('/test', (req, res) => {
      res.send('OK')
    })

    server = http.createServer(app)
  })

  it('adds content security policy', async () => {
    const response = await request(server)
      .get('/test')
      .set('X-Forwarded-Proto', 'https')

    assert.equal(
      response.headers['content-security-policy'],
      'upgrade-insecure-requests'
    )
  })

  it('adds Strict-Transport-Security', async () => {
    const response = await request(server)
      .get('/test')
      .set('X-Forwarded-Proto', 'https')

    assert.equal(
      response.headers['strict-transport-security'],
      'max-age=31536000; includeSubDomains; preload'
    )
  })

  it('redirects from http to https', async () => {
    const response = await request(server)
      .get('/secure-only')
      .set('Host', 'example.com')
      .set('X-Forwarded-Proto', 'http')

    assert.equal(response.status, 302)
    assert.equal(response.headers.location, 'https://example.com/secure-only')
    assert.equal(response.headers['strict-transport-security'], undefined)
  })

  it('calls next() when protocol is already https', async () => {
    const response = await request(server)
      .get('/test')
      .set('X-Forwarded-Proto', 'https')

    assert.equal(response.status, 200)
    assert.equal(response.text, 'OK')
  })

  it('calls next() without headers when not behind a proxy', async () => {
    const response = await request(server).get('/test')

    assert.equal(response.status, 200)
    assert.equal(response.text, 'OK')
    assert.equal(response.headers['content-security-policy'], undefined)
    assert.equal(response.headers['strict-transport-security'], undefined)
  })
})

/**
 * @import { Server } from 'node:http'
 * @import { Express } from 'express'
 */
