import { existsSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { cwd } from 'node:process'
import { fileURLToPath } from 'node:url'

import nhsukFrontendPkg from 'nhsuk-frontend/package.json' with { type: 'json' }

import pkg from '../package.json' with { type: 'json' }

/**
 * Application path
 */
export const appPath = cwd()

/**
 * Script path
 */
export const scriptPath =
  process.mainModule?.filename ?? join(appPath, 'app.js')

/**
 * Environment variables path
 */
export const envPath = join(dirname(scriptPath), '.env')

/**
 * NHS prototype kit path
 */
export const prototypeKitPath = dirname(import.meta.dirname)

/**
 * NHS prototype kit version
 */
export const prototypeKitVersion = `v${pkg.version}`

/**
 * NHS.UK frontend path
 */
export const nhsukFrontendPath = fileURLToPath(
  dirname(import.meta.resolve('nhsuk-frontend/package.json'))
)

/**
 * NHS.UK frontend version
 */
export const nhsukFrontendVersion = `v${nhsukFrontendPkg.version}`

/**
 * Node.js module path
 */
export const modulePath = dirname(nhsukFrontendPath)
export const moduleBase = resolve(modulePath, '..')

/**
 * Node.js module paths
 */
export const modulePaths = Array.from(
  new Set([
    // Local prototype modules
    join(appPath, 'node_modules'),

    // NHS prototype kit modules (optional)
    join(prototypeKitPath, 'node_modules'),

    // NHS prototype kit when linked (optional)
    // or when part of an npm workspace
    modulePath
  ])
)

/**
 * Nunjucks search paths
 */
export const searchPaths = [
  join(prototypeKitPath, 'lib/views'),

  // Local prototype or NHS prototype kit modules
  ...modulePaths,

  // NHS.UK frontend paths
  join(nhsukFrontendPath, 'dist/nhsuk/components'),
  join(nhsukFrontendPath, 'dist/nhsuk/macros'),
  join(nhsukFrontendPath, 'dist/nhsuk'),
  join(nhsukFrontendPath, 'dist')
]

// Load environment variables (optional)
if (existsSync(envPath)) {
  // The process.loadEnvFile function was experimental but added to
  // Node in 22.21.0
  // See https://nodejs.org/api/process.html#processloadenvfilepath
  // eslint-disable-next-line n/no-unsupported-features/node-builtins
  process.loadEnvFile(envPath)
}
