import assert from 'node:assert/strict'
import fs from 'node:fs'
import { join, relative } from 'node:path'
import { beforeEach, describe, it, mock } from 'node:test'

import * as config from '../nhsuk-prototype-kit.config.js'
import { NunjucksAutoRoutingView } from './nunjucks-auto-routing-view.js'

describe('NunjucksAutoRoutingView', () => {
  let /** @type {string[]} */ paths

  /**
   * @param {string} name - View name
   */
  function getPaths(name) {
    const view = new NunjucksAutoRoutingView(name, {
      engines: {
        '.html': (path, options, callback) => callback(),
        '.njk': (path, options, callback) => callback()
      },
      root: ['app/views']
    })

    return new Promise((resolve) => {
      return view.render({}, () => resolve(paths))
    })
  }

  beforeEach(() => {
    paths = []

    mock.method(fs, 'statSync', (path) => {
      paths.push(relative(config.prototypeKitPath, path))

      // Template always not found
      return undefined
    })
  })

  describe('render', () => {
    const routes = [
      {
        name: 'index',
        paths: [join('app/views', 'index.html'), join('app/views', 'index.njk')]
      },
      {
        name: 'index/',
        paths: [join('app/views', 'index.html'), join('app/views', 'index.njk')]
      },
      {
        name: 'index.html',
        paths: [join('app/views', 'index.html'), join('app/views', 'index.njk')]
      },
      {
        name: 'index.njk',
        paths: [join('app/views', 'index.njk')]
      },
      {
        name: 'simple',
        paths: [
          join('app/views', 'simple.html'),
          join('app/views', 'simple.njk'),
          join('app/views', 'simple/index.html'),
          join('app/views', 'simple/index.njk')
        ]
      },
      {
        name: 'simple/',
        paths: [
          join('app/views', 'simple.html'),
          join('app/views', 'simple.njk'),
          join('app/views', 'simple/index.html'),
          join('app/views', 'simple/index.njk')
        ]
      },
      {
        name: 'simple.html',
        paths: [
          join('app/views', 'simple.html'),
          join('app/views', 'simple.njk'),
          join('app/views', 'simple/index.html'),
          join('app/views', 'simple/index.njk')
        ]
      },
      {
        name: 'simple.njk',
        paths: [
          join('app/views', 'simple.njk'),
          join('app/views', 'simple/index.html'),
          join('app/views', 'simple/index.njk')
        ]
      },
      {
        name: 'nested/index',
        paths: [
          join('app/views', 'nested/index.html'),
          join('app/views', 'nested/index.njk')
        ]
      },
      {
        name: 'nested/index/',
        paths: [
          join('app/views', 'nested/index.html'),
          join('app/views', 'nested/index.njk')
        ]
      },
      {
        name: 'nested/index.html',
        paths: [
          join('app/views', 'nested/index.html'),
          join('app/views', 'nested/index.njk')
        ]
      },
      {
        name: 'nested/index.njk',
        paths: [join('app/views', 'nested/index.njk')]
      },
      {
        name: 'nested/example',
        paths: [
          join('app/views', 'nested/example.html'),
          join('app/views', 'nested/example.njk'),
          join('app/views', 'nested/example/index.html'),
          join('app/views', 'nested/example/index.njk')
        ]
      },
      {
        name: 'nested/example/',
        paths: [
          join('app/views', 'nested/example.html'),
          join('app/views', 'nested/example.njk'),
          join('app/views', 'nested/example/index.html'),
          join('app/views', 'nested/example/index.njk')
        ]
      },
      {
        name: 'nested/example.html',
        paths: [
          join('app/views', 'nested/example.html'),
          join('app/views', 'nested/example.njk'),
          join('app/views', 'nested/example/index.html'),
          join('app/views', 'nested/example/index.njk')
        ]
      },
      {
        name: 'nested/example.njk',
        paths: [
          join('app/views', 'nested/example.njk'),
          join('app/views', 'nested/example/index.html'),
          join('app/views', 'nested/example/index.njk')
        ]
      },
      {
        name: 'nested/again/index',
        paths: [
          join('app/views', 'nested/again/index.html'),
          join('app/views', 'nested/again/index.njk')
        ]
      },
      {
        name: 'nested/again/index/',
        paths: [
          join('app/views', 'nested/again/index.html'),
          join('app/views', 'nested/again/index.njk')
        ]
      },
      {
        name: 'nested/again/index.html',
        paths: [
          join('app/views', 'nested/again/index.html'),
          join('app/views', 'nested/again/index.njk')
        ]
      },
      {
        name: 'nested/again/index.njk',
        paths: [join('app/views', 'nested/again/index.njk')]
      },
      {
        name: 'nested/again/example',
        paths: [
          join('app/views', 'nested/again/example.html'),
          join('app/views', 'nested/again/example.njk'),
          join('app/views', 'nested/again/example/index.html'),
          join('app/views', 'nested/again/example/index.njk')
        ]
      },
      {
        name: 'nested/again/example/',
        paths: [
          join('app/views', 'nested/again/example.html'),
          join('app/views', 'nested/again/example.njk'),
          join('app/views', 'nested/again/example/index.html'),
          join('app/views', 'nested/again/example/index.njk')
        ]
      },
      {
        name: 'nested/again/example.html',
        paths: [
          join('app/views', 'nested/again/example.html'),
          join('app/views', 'nested/again/example.njk'),
          join('app/views', 'nested/again/example/index.html'),
          join('app/views', 'nested/again/example/index.njk')
        ]
      },
      {
        name: 'nested/again/example.njk',
        paths: [
          join('app/views', 'nested/again/example.njk'),
          join('app/views', 'nested/again/example/index.html'),
          join('app/views', 'nested/again/example/index.njk')
        ]
      }
    ]

    const routesFiles = [
      {
        name: 'data.json',
        paths: [
          join('app/views', 'data.json.html'),
          join('app/views', 'data.json.njk'),
          join('app/views', 'data.json/index.html'),
          join('app/views', 'data.json/index.njk')
        ]
      },
      {
        name: 'nested/data.json',
        paths: [
          join('app/views', 'nested/data.json.html'),
          join('app/views', 'nested/data.json.njk'),
          join('app/views', 'nested/data.json/index.html'),
          join('app/views', 'nested/data.json/index.njk')
        ]
      },
      {
        name: 'nested.html/manifest.json',
        paths: [
          join('app/views', 'nested.html/manifest.json.html'),
          join('app/views', 'nested.html/manifest.json.njk'),
          join('app/views', 'nested.html/manifest.json/index.html'),
          join('app/views', 'nested.html/manifest.json/index.njk')
        ]
      },
      {
        name: 'v1.2',
        paths: [
          join('app/views', 'v1.2.html'),
          join('app/views', 'v1.2.njk'),
          join('app/views', 'v1.2/index.html'),
          join('app/views', 'v1.2/index.njk')
        ]
      },
      {
        name: 'feature/v2.0',
        paths: [
          join('app/views', 'feature/v2.0.html'),
          join('app/views', 'feature/v2.0.njk'),
          join('app/views', 'feature/v2.0/index.html'),
          join('app/views', 'feature/v2.0/index.njk')
        ]
      }
    ]

    for (const route of routes) {
      it(`should try view paths for ${route.name}`, async () => {
        const paths = await getPaths(route.name)
        assert.deepEqual(paths, route.paths)
      })
    }

    for (const route of routesFiles) {
      it(`should try view paths for unknown type ${route.name}`, async () => {
        const paths = await getPaths(route.name)
        assert.deepEqual(paths, route.paths)
      })
    }
  })
})
