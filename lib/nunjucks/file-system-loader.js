import fs from 'node:fs'

import nunjucks from 'nunjucks'

import * as files from '../utils/files.js'

export class FileSystemLoader extends nunjucks.FileSystemLoader {
  /**
   * @param {string} name
   * @returns {LoaderSource}
   */
  getSource(name) {
    const { noCache, pathsToNames, searchPaths } = this

    // Resolve path with optional `node_modules/` prefix
    const paths = files.resolveModule(name, searchPaths)
    const path = files.first(paths)

    // @ts-ignore Allow null for template not found
    if (!path) return null

    pathsToNames[path] = name

    const source = {
      src: fs.readFileSync(path, 'utf-8'),
      path,
      noCache
    }

    this.emit('load', name, source)

    return source
  }
}

/**
 * @import { LoaderSource } from 'nunjucks'
 */
