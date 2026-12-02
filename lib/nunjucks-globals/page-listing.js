import { posix, sep } from 'node:path'

import { globSync } from 'glob'

import { unslugify } from '../nunjucks-filters/unslugify.js'

const collator = new Intl.Collator('en', {
  ignorePunctuation: true,
  numeric: true,
  sensitivity: 'base'
})

/**
 * List pages beneath a URL path in the configured views directories
 *
 * @param {string} [path] - URL path to list pages from
 * @param {string | string[]} [viewsPath] - User views directories
 * @param {Router} [routes] - User Express router
 */
export function pageListing(path = '/', viewsPath = [], routes) {
  if (!path.startsWith('/')) {
    throw new TypeError('pageListing path must start with "/"')
  }

  const basePath = posix.normalize(path).replace(/\/$/, '') || '/'
  const hrefs = new Set()

  /** @type {Map<string, Page>} */
  const cache = new Map()
  const children = []

  cache.set(basePath, {
    text: '',
    href: basePath,
    children
  })

  // Index pages in the views directories
  for (const cwd of [viewsPath].flat()) {
    const paths = globSync('**/*.{html,njk}', {
      cwd,
      nodir: true
    })

    for (const path of paths) {
      const { dir, name } = posix.parse(path.split(sep).join('/'))
      hrefs.add(posix.join('/', dir, name === 'index' ? '' : name))
    }
  }

  // Index pages in the Express routes stack
  for (const { route } of routes?.stack ?? []) {
    const isAllowed = route?.stack.some(
      ({ method }) => method === 'get' || method === undefined
    )

    // Only allow GET routes
    if (!route || !isAllowed) {
      continue
    }

    for (const path of [route.path].flat()) {
      const isAllowed = typeof path === 'string' && path.startsWith('/')

      // Skip regex routes
      if (!isAllowed) {
        continue
      }

      let isDynamic = false
      const literalPath = path.replace(/\\(.)|[:*{}]/g, (match, escaped) => {
        if (typeof escaped === 'string') {
          return escaped
        }

        isDynamic = true
        return match
      })

      if (isDynamic) {
        continue
      }

      // Remove trailing slash
      const href = posix.normalize(literalPath).replace(/\/$/, '')

      hrefs.add(href || '/')
    }
  }

  for (const href of hrefs) {
    if (href.startsWith(basePath === '/' ? '/' : `${basePath}/`)) {
      createParent(href, cache)
    }
  }

  // Sort pages
  return sortPage({ children })
}

/**
 * Create or return existing parent page
 *
 * @param {string} dir - Page directory
 * @param {Map<string, Page>} cache - Page cache
 * @returns {Page} Page
 */
function createParent(dir, cache) {
  let page = cache.get(dir)

  if (page) {
    return page
  }

  const parent = posix.dirname(dir)
  const name = posix.basename(dir)
  const { children } = createParent(parent, cache)

  page = createPage(children, parent, name)

  cache.set(dir, page)

  return page
}

/**
 * Create page
 *
 * @param {Page[]} siblings - Page siblings
 * @param {string} parent - Page directory
 * @param {string} name - Page name
 * @returns {Page} Page
 */
function createPage(siblings, parent, name) {
  const length = siblings.push({
    text: unslugify(name),
    href: posix.join(parent, name),
    children: []
  })

  return siblings[length - 1]
}

/**
 * @param {Pick<Page, 'children'>} page
 */
function sortPage({ children }) {
  children.sort((pageA, pageB) => collator.compare(pageA.href, pageB.href))
  children.forEach(sortPage)
  return children
}

/**
 * @typedef {object} Page
 * @property {string} text - Page text
 * @property {string} href - Page href
 * @property {string} [parent] - Page directory
 * @property {Page[]} children - Page children
 */

/**
 * @import { Router } from 'express'
 */
