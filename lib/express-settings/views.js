import { join, resolve } from 'node:path'

import * as config from '../nhsuk-prototype-kit.config.js'

/**
 * Set views search paths
 *
 * @param {Express} app
 * @param {Pick<Options, 'viewsPath'>} options
 */
export function setViews(app, options) {
  const viewsPath = [options.viewsPath]
    .flat()
    .map((path) => resolve(path))

    // Exclude Nunjucks search paths
    .filter((path) => !config.searchPaths.includes(path))

    // Include prototype kit views
    .concat(join(config.prototypeKitPath, 'lib/views'))

  app.set('views', viewsPath)
}

/**
 * @import { Express } from 'express'
 * @import { Options } from '../nhsuk-prototype-kit.js'
 */
