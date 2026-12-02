import { pageListing } from './page-listing.js'

/**
 * @param {Environment} nunjucksEnv
 * @param {Pick<Options, 'viewsPath' | 'routes'>} options
 */
export function addAll(nunjucksEnv, { viewsPath, routes }) {
  nunjucksEnv.addGlobal('pageListing', (path) =>
    pageListing(path, viewsPath, routes)
  )

  return nunjucksEnv
}

export { pageListing }

/**
 * @import { Environment } from 'nunjucks'
 * @import { Options } from '../nhsuk-prototype-kit.js'
 */
