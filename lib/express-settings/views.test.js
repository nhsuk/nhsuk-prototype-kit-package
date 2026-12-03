import assert from 'node:assert/strict'
import { join } from 'node:path'
import { describe, it } from 'node:test'

import express from 'express'

import * as config from '../nhsuk-prototype-kit.config.js'
import { setViews } from './views.js'

describe('setViews', () => {
  const app = express()

  it('sets the app views search paths', async () => {
    const viewsPath = ['app/views']

    setViews(app, { viewsPath })

    assert.deepEqual(app.get('views'), [
      join(config.prototypeKitPath, 'app/views'),
      join(config.prototypeKitPath, 'lib/views')
    ])
  })

  it('removes Nunjucks search paths', async () => {
    const viewsPath = ['app/views', ...config.searchPaths]

    setViews(app, { viewsPath })

    assert.deepEqual(app.get('views'), [
      join(config.prototypeKitPath, 'app/views'),
      join(config.prototypeKitPath, 'lib/views')
    ])
  })
})
