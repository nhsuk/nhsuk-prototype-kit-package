import { pathToFileURL } from 'node:url'

import { cleanPlugin } from 'esbuild-clean-plugin'
import { sassPlugin } from 'esbuild-sass-plugin'

import * as config from './nhsuk-prototype-kit.config.js'
import * as files from './utils/files.js'

const { NODE_ENV } = process.env

export default /** @satisfies {BuildOptions} */ ({
  alias: {
    'nhsuk-frontend': '/nhsuk-frontend/nhsuk-frontend.min.js'
  },
  bundle: true,
  entryNames: '[dir]/[name]',
  external: ['/assets/*', '/images/*', '/nhsuk-frontend/*'],
  format: 'esm',
  legalComments: 'none',
  metafile: true,
  minify: NODE_ENV === 'production',
  outbase: 'app',
  outdir: 'public',
  plugins: [
    cleanPlugin(),
    sassPlugin({
      embedded: true,
      importers: config.modulePaths.map((root) => ({
        findFileUrl(url) {
          const [filepath] = files.resolveModule(url, root)
          return filepath ? pathToFileURL(filepath) : null
        }
      })),
      loadPaths: config.modulePaths,
      silenceDeprecations: ['import'],
      quietDeps: true,
      sourceMap: true,
      sourceMapIncludeSources: true
    })
  ],
  publicPath: '/',
  sourcemap: NODE_ENV === 'production' ? 'linked' : 'inline',
  target: 'es2015'
})

/**
 * @import { BuildOptions } from 'esbuild'
 */
