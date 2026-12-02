import express from 'express'
import * as nunjucks from 'nhsuk-frontend/lib/nunjucks/environment.mjs'

import * as config from '../nhsuk-prototype-kit.config.js'

/**
 * Normalise prototype kit options
 *
 * @param {Partial<Options>} [options]
 * @returns {Options}
 */
export function normaliseOptions(options = {}) {
  const { NODE_ENV } = process.env

  let {
    serviceName = 'Service name goes here',
    app = express(),
    nunjucks: nunjucksEnv,
    viewsPath = []
  } = options

  if (!nunjucksEnv || !app.get('nunjucksEnv')) {
    viewsPath = [viewsPath].flat().concat(config.searchPaths)
    nunjucksEnv ??= nunjucks.configure(viewsPath, {
      express: app,
      noCache: NODE_ENV !== 'production',
      lstripBlocks: true, // Remove leading spaces from a block/tag
      trimBlocks: true // Remove trailing newlines from a block/tag
    })
  }

  return { ...options, serviceName, app, viewsPath, nunjucks: nunjucksEnv }
}

/**
 * @import { Options } from '../nhsuk-prototype-kit.js'
 */
