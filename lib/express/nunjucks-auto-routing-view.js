import fs from 'node:fs'
import { basename, dirname, extname, join, resolve, sep } from 'node:path'

import View from 'express/lib/view.js'

export class NunjucksAutoRoutingView extends View {
  /**
   * @param {string} name
   * @param {ViewOptions} options
   */
  constructor(name, options) {
    const { defaultEngine: ext = 'html' } = options

    // Allowed extensions
    const exts = Object.keys(options.engines)

    // Remove trailing slash
    name = name.replace(/[\\/]+$/, '')

    // Append default engine extension if not allowed
    if (!exts.includes(extname(name))) {
      name += ext.startsWith('.') ? ext : `.${ext}`
    }

    super(name, options)
  }

  /**
   * Resolve [name].html with fallbacks
   *
   * 1. Not found: Try [name].njk
   * 2. Not found: Try [name]/index.html (for directory-style URLs)
   * 3. Not found: Try [name]/index.njk (for directory-style URLs)
   *
   * @param {string} dir
   * @param {string} file
   */
  resolve(dir, file) {
    let path = join(dir, file)
    const paths = [path]

    // Try appending .njk if we haven't already
    if (path.endsWith('.html')) {
      path = path.replace(/\.html$/, '.njk')
      paths.push(path)
    }

    // Try appending /index.html if we haven't already
    if (path.endsWith('.njk') && basename(path) !== 'index.njk') {
      path = join(path.replace(/\.njk$/, ''), 'index.html')
      paths.push(path, path.replace(/\.html$/, '.njk'))
    }

    // Pick first view that exists
    return paths.find((path) =>
      fs.statSync(path, { throwIfNoEntry: false })?.isFile()
    )
  }

  /**
   * Lookup view
   *
   * @param {string} name
   */
  lookup(name) {
    const viewsPaths = [this.root].flat()

    // Restrict to root paths with trailing separators
    const roots = viewsPaths.map((viewsPath) => resolve(viewsPath) + sep)

    // Filter only views within allowed root paths
    const views = roots
      .map((root) => resolve(root, name))
      .filter((view) => roots.some((root) => view.startsWith(root)))

    // Resolve first view that exists
    return new Set(views)
      .values() // Lazy iterator, stops checking once found
      .map((view) => this.resolve(dirname(view), basename(view)))
      .find(Boolean)
  }
}

/**
 * @import { ViewOptions } from 'express/lib/view.js'
 */
