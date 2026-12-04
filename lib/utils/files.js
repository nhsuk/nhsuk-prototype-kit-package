import fs from 'node:fs'
import path from 'node:path'

/**
 * Resolve filepath from one or more roots
 *
 * @param {string} filepath - Path to resolve
 * @param {string | string[]} roots - Allowed root paths
 */
export function resolve(filepath, roots) {
  const allowed = [roots].flat().map((root) => path.resolve(root) + path.sep)

  // Filter only views within allowed root paths
  const filepaths = allowed
    .map((root) => path.resolve(root, filepath))
    .filter((filepath) => allowed.some((root) => filepath.startsWith(root)))

  return Array.from(new Set(filepaths))
}

/**
 * Resolve Node.js module filepath from one or more roots
 *
 * @param {string} filepath - Path to resolve with optional `node_modules/` prefix
 * @param {string | string[]} roots - Allowed root paths
 */
export function resolveModule(filepath, roots) {
  filepath = path.normalize(filepath)

  // Remove `node_modules/` prefix from filepath
  if (filepath.startsWith(`node_modules${path.sep}`)) {
    filepath = path.relative('node_modules', filepath)

    // Filter only `node_modules` search paths
    roots = [roots].flat().filter((root) => {
      return path.basename(root) === 'node_modules'
    })
  }

  return resolve(filepath, roots)
}

/**
 * Pick first filepath that exists
 *
 * @param {string[]} filepaths - Paths to check
 */
export function first(filepaths) {
  return filepaths.find((filepath) =>
    fs.statSync(filepath, { throwIfNoEntry: false })?.isFile()
  )
}
