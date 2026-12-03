import assert from 'node:assert/strict'
import fs from 'node:fs'
import { join, relative } from 'node:path'
import { beforeEach, describe, it, mock } from 'node:test'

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
      root: 'views'
    })

    return new Promise((resolve) => {
      return view.render({}, () => resolve(paths))
    })
  }

  beforeEach(() => {
    paths = []

    mock.method(fs, 'statSync', (path) => {
      paths.push(relative('.', path))

      // Template always not found
      return undefined
    })
  })

  describe('render', () => {
    const routes = [
      {
        name: 'index',
        paths: [join('views', 'index.html'), join('views', 'index.njk')]
      },
      {
        name: 'index/',
        paths: [join('views', 'index.html'), join('views', 'index.njk')]
      },
      {
        name: 'index.html',
        paths: [join('views', 'index.html'), join('views', 'index.njk')]
      },
      {
        name: 'index.njk',
        paths: [join('views', 'index.njk')]
      },
      {
        name: 'simple',
        paths: [
          join('views', 'simple.html'),
          join('views', 'simple.njk'),
          join('views', 'simple/index.html'),
          join('views', 'simple/index.njk')
        ]
      },
      {
        name: 'simple/',
        paths: [
          join('views', 'simple.html'),
          join('views', 'simple.njk'),
          join('views', 'simple/index.html'),
          join('views', 'simple/index.njk')
        ]
      },
      {
        name: 'simple.html',
        paths: [
          join('views', 'simple.html'),
          join('views', 'simple.njk'),
          join('views', 'simple/index.html'),
          join('views', 'simple/index.njk')
        ]
      },
      {
        name: 'simple.njk',
        paths: [
          join('views', 'simple.njk'),
          join('views', 'simple/index.html'),
          join('views', 'simple/index.njk')
        ]
      },
      {
        name: 'nested/index',
        paths: [
          join('views', 'nested/index.html'),
          join('views', 'nested/index.njk')
        ]
      },
      {
        name: 'nested/index/',
        paths: [
          join('views', 'nested/index.html'),
          join('views', 'nested/index.njk')
        ]
      },
      {
        name: 'nested/index.html',
        paths: [
          join('views', 'nested/index.html'),
          join('views', 'nested/index.njk')
        ]
      },
      {
        name: 'nested/index.njk',
        paths: [join('views', 'nested/index.njk')]
      },
      {
        name: 'nested/example',
        paths: [
          join('views', 'nested/example.html'),
          join('views', 'nested/example.njk'),
          join('views', 'nested/example/index.html'),
          join('views', 'nested/example/index.njk')
        ]
      },
      {
        name: 'nested/example/',
        paths: [
          join('views', 'nested/example.html'),
          join('views', 'nested/example.njk'),
          join('views', 'nested/example/index.html'),
          join('views', 'nested/example/index.njk')
        ]
      },
      {
        name: 'nested/example.html',
        paths: [
          join('views', 'nested/example.html'),
          join('views', 'nested/example.njk'),
          join('views', 'nested/example/index.html'),
          join('views', 'nested/example/index.njk')
        ]
      },
      {
        name: 'nested/example.njk',
        paths: [
          join('views', 'nested/example.njk'),
          join('views', 'nested/example/index.html'),
          join('views', 'nested/example/index.njk')
        ]
      },
      {
        name: 'nested/again/index',
        paths: [
          join('views', 'nested/again/index.html'),
          join('views', 'nested/again/index.njk')
        ]
      },
      {
        name: 'nested/again/index/',
        paths: [
          join('views', 'nested/again/index.html'),
          join('views', 'nested/again/index.njk')
        ]
      },
      {
        name: 'nested/again/index.html',
        paths: [
          join('views', 'nested/again/index.html'),
          join('views', 'nested/again/index.njk')
        ]
      },
      {
        name: 'nested/again/index.njk',
        paths: [join('views', 'nested/again/index.njk')]
      },
      {
        name: 'nested/again/example',
        paths: [
          join('views', 'nested/again/example.html'),
          join('views', 'nested/again/example.njk'),
          join('views', 'nested/again/example/index.html'),
          join('views', 'nested/again/example/index.njk')
        ]
      },
      {
        name: 'nested/again/example/',
        paths: [
          join('views', 'nested/again/example.html'),
          join('views', 'nested/again/example.njk'),
          join('views', 'nested/again/example/index.html'),
          join('views', 'nested/again/example/index.njk')
        ]
      },
      {
        name: 'nested/again/example.html',
        paths: [
          join('views', 'nested/again/example.html'),
          join('views', 'nested/again/example.njk'),
          join('views', 'nested/again/example/index.html'),
          join('views', 'nested/again/example/index.njk')
        ]
      },
      {
        name: 'nested/again/example.njk',
        paths: [
          join('views', 'nested/again/example.njk'),
          join('views', 'nested/again/example/index.html'),
          join('views', 'nested/again/example/index.njk')
        ]
      }
    ]

    const routesFiles = [
      {
        name: 'data.json',
        paths: [
          join('views', 'data.json.html'),
          join('views', 'data.json.njk'),
          join('views', 'data.json/index.html'),
          join('views', 'data.json/index.njk')
        ]
      },
      {
        name: 'nested/data.json',
        paths: [
          join('views', 'nested/data.json.html'),
          join('views', 'nested/data.json.njk'),
          join('views', 'nested/data.json/index.html'),
          join('views', 'nested/data.json/index.njk')
        ]
      },
      {
        name: 'nested.html/manifest.json',
        paths: [
          join('views', 'nested.html/manifest.json.html'),
          join('views', 'nested.html/manifest.json.njk'),
          join('views', 'nested.html/manifest.json/index.html'),
          join('views', 'nested.html/manifest.json/index.njk')
        ]
      },
      {
        name: 'v1.2',
        paths: [
          join('views', 'v1.2.html'),
          join('views', 'v1.2.njk'),
          join('views', 'v1.2/index.html'),
          join('views', 'v1.2/index.njk')
        ]
      },
      {
        name: 'feature/v2.0',
        paths: [
          join('views', 'feature/v2.0.html'),
          join('views', 'feature/v2.0.njk'),
          join('views', 'feature/v2.0/index.html'),
          join('views', 'feature/v2.0/index.njk')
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
