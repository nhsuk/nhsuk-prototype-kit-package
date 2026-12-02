import { pageListing } from './page-listing.js'

/**
 * @param {Environment} nunjucksEnv
 * @param {Pick<Options, 'viewsPath'>} options
 */
export function addAll(nunjucksEnv, { viewsPath }) {
  nunjucksEnv.addGlobal('pageListing', (path) => pageListing(path, viewsPath))

  return nunjucksEnv
}

export { pageListing }

/**
 * @import { Environment } from 'nunjucks'
 * @import { Options } from '../nhsuk-prototype-kit.js'
 */
