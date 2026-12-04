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
 * Pick first filepath that exists
 *
 * @param {string[]} filepaths - Paths to check
 */
export function first(filepaths) {
  return filepaths.find((filepath) =>
    fs.statSync(filepath, { throwIfNoEntry: false })?.isFile()
  )
}
