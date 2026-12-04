import express from 'express'
import { Environment } from 'nunjucks'

import * as config from '../nhsuk-prototype-kit.config.js'
import { FileSystemLoader } from '../nunjucks/file-system-loader.js'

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

    if (!nunjucksEnv) {
      const noCache = NODE_ENV !== 'production'
      const loader = new FileSystemLoader(viewsPath, { noCache })

      nunjucksEnv = new Environment(loader, {
        noCache,
        lstripBlocks: true, // Remove leading spaces from a block/tag
        trimBlocks: true // Remove trailing newlines from a block/tag
      })
    }

    nunjucksEnv.express(app)
  }

  return { ...options, serviceName, app, viewsPath, nunjucks: nunjucksEnv }
}

/**
 * @import { Options } from '../nhsuk-prototype-kit.js'
 */
