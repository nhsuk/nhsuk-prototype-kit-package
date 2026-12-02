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
 */
export function pageListing(path = '/', viewsPath = []) {
  if (!path.startsWith('/')) {
    throw new TypeError('pageListing path must start with "/"')
  }

  const basePath = posix.normalize(path).replace(/\/$/, '') || '/'

  /** @type {Map<string, Page>} */
  const cache = new Map()
  const children = []

  cache.set(basePath, {
    text: '',
    href: basePath,
    children
  })

  for (const cwd of [viewsPath].flat()) {
    const paths = globSync('**/*.{html,njk}', {
      cwd,
      nodir: true
    })

    for (const path of paths) {
      const { dir, name } = posix.parse(path.split(sep).join('/'))
      const href = posix.join('/', dir, name === 'index' ? '' : name)

      if (href.startsWith(basePath === '/' ? '/' : `${basePath}/`)) {
        createParent(href, cache)
      }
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

  const { dir: parent, name } = posix.parse(dir)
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
