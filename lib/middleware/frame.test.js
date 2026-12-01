import assert from 'node:assert/strict'
import http from 'node:http'
import { beforeEach, describe, it } from 'node:test'

import request from 'supertest'

import * as expressSettings from '../express-settings/index.js'
import { normaliseOptions } from '../utils/index.js'
import { frame } from './frame.js'

describe('frame', () => {
  let /** @type {Server} */ server
  let /** @type {Express} */ app

  beforeEach(() => {
    const options = normaliseOptions()

    app = expressSettings.setAll(options.app, options)
    app.use(frame)

    server = http.createServer(app)
  })

  describe('GET /frame', () => {
    it('returns 200', async () => {
      const response = await request(server).get('/frame')
      assert.equal(response.status, 200)
    })

    it('renders the frame template', async () => {
      const response = await request(server).get('/frame')
      assert.ok(response.text.includes('class="app-frame__iframe"'))
    })

    it('defaults iframeSrc to / when no url param is given', async () => {
      const response = await request(server).get('/frame')
      assert.ok(response.text.includes('src="/"'))
    })

    it('uses the url param as iframeSrc', async () => {
      const response = await request(server)
        .get('/frame')
        .query({ url: '/my-page' })
      assert.ok(response.text.includes('src="/my-page"'))
    })

    it('preserves query strings in the url param', async () => {
      const response = await request(server)
        .get('/frame')
        .query({ url: '/search?q=foo' })
      assert.ok(response.text.includes('src="/search?q=foo"'))
    })

    it('rejects protocol-relative URLs', async () => {
      const response = await request(server)
        .get('/frame')
        .query({ url: '//evil.com' })
      assert.ok(response.text.includes('src="/"'))
    })

    it('rejects absolute external URLs', async () => {
      const response = await request(server)
        .get('/frame')
        .query({ url: 'https://evil.com' })
      assert.ok(response.text.includes('src="/"'))
    })

    it('rejects backslash URLs that browsers treat as protocol-relative', async () => {
      const response = await request(server)
        .get('/frame')
        .query({ url: '/\\evil.com' })
      assert.ok(response.text.includes('src="/"'))
    })

    it('rejects URLs with tabs or newlines that browsers strip', async () => {
      const response = await request(server)
        .get('/frame')
        .query({ url: '/\t/evil.com' })
      assert.ok(response.text.includes('src="/"'))
    })

    it('preserves hashes in the url param', async () => {
      const response = await request(server)
        .get('/frame')
        .query({ url: '/my-page#section' })
      assert.ok(response.text.includes('src="/my-page#section"'))
    })
  })

  describe('other requests', () => {
    it('calls next() for non-frame paths', async () => {
      const response = await request(server).get('/other-page')
      assert.equal(response.status, 404)
    })

    it('calls next() for POST /frame', async () => {
      const response = await request(server).post('/frame')
      assert.equal(response.status, 404)
    })
  })
})

/**
 * @import { Server } from 'node:http'
 * @import { Express } from 'express'
 */
