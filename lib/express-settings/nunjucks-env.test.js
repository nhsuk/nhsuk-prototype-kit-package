import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'

import express from 'express'
import nunjucks from 'nunjucks'

import { setNunjucksEnv } from './nunjucks-env.js'

describe('setNunjucksEnv', () => {
  let /** @type {Express} */ app
  let /** @type {Environment} */ nunjucksEnv

  beforeEach(() => {
    app = express()
    nunjucksEnv = nunjucks.configure(['app/views'])
  })

  it('sets the app Nunjucks environment', async () => {
    setNunjucksEnv(app, { nunjucks: nunjucksEnv })

    assert.equal(app.get('nunjucksEnv'), nunjucksEnv)
  })

  it('preserves an existing Nunjucks environment', async () => {
    const customNunjucksEnv = nunjucks.configure(['app/views'])
    customNunjucksEnv.express(app)

    setNunjucksEnv(app, { nunjucks: nunjucksEnv })

    assert.equal(app.get('nunjucksEnv'), customNunjucksEnv)
  })
})

/**
 * @import { Express } from 'express'
 * @import { Environment } from 'nunjucks'
 */
