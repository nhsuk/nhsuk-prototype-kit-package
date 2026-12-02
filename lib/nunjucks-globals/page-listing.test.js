import assert from 'node:assert/strict'
import { join } from 'node:path'
import { beforeEach, describe, it } from 'node:test'

import express from 'express'

import { prototypeKitPath } from '.././nhsuk-prototype-kit.config.js'
import { normaliseOptions } from '../utils/index.js'
import { addAll } from './index.js'
import { pageListing } from './page-listing.js'

describe('pageListing', () => {
  let /** @type {Environment} */ env
  let /** @type {string} */ viewsPath

  beforeEach(() => {
    const options = normaliseOptions({
      app: express().set('view engine', 'html'),
      viewsPath: [join(prototypeKitPath, 'test/fixtures/views')]
    })

    env = options.nunjucks
    viewsPath = options.viewsPath[0]

    addAll(env, { viewsPath })
  })

  it('lists all routes to pages as objects with children', () => {
    const result = pageListing('/', viewsPath)

    assert.deepEqual(result, [
      {
        text: '404',
        href: '/404',
        children: []
      },
      {
        text: '500',
        href: '/500',
        children: []
      },
      {
        text: 'Error',
        href: '/error',
        children: []
      },
      {
        text: 'Layout',
        href: '/layout',
        children: []
      },
      {
        text: 'Nested',
        href: '/nested',
        children: [
          {
            text: 'Example',
            href: '/nested/example',
            children: []
          },
          {
            text: 'More',
            href: '/nested/more',
            children: [
              {
                text: 'Example',
                href: '/nested/more/example',
                children: []
              }
            ]
          }
        ]
      },
      {
        text: 'Nested with njk',
        href: '/nested-with-njk',
        children: []
      },
      {
        text: 'Simple',
        href: '/simple',
        children: []
      },
      {
        text: 'With njk',
        href: '/with-njk',
        children: []
      }
    ])
  })

  it('lists a URL subtree with full URLs and no parent or sibling pages', () => {
    const expected = [
      {
        text: 'Example',
        href: '/nested/example',
        children: []
      },
      {
        text: 'More',
        href: '/nested/more',
        children: [
          {
            text: 'Example',
            href: '/nested/more/example',
            children: []
          }
        ]
      }
    ]

    assert.deepEqual(pageListing('/nested', viewsPath), expected)
    assert.deepEqual(pageListing('/nested/', viewsPath), expected)
    assert.deepEqual(pageListing('/missing', viewsPath), [])
  })

  it('merges views directories without duplicate pages or directory indexes', () => {
    const result = pageListing('/', [viewsPath, join(viewsPath, 'nested')])

    assert.deepEqual(result, [
      {
        text: '404',
        href: '/404',
        children: []
      },
      {
        text: '500',
        href: '/500',
        children: []
      },
      {
        text: 'Error',
        href: '/error',
        children: []
      },
      {
        text: 'Example',
        href: '/example',
        children: []
      },
      {
        text: 'Layout',
        href: '/layout',
        children: []
      },
      {
        text: 'More',
        href: '/more',
        children: [
          {
            text: 'Example',
            href: '/more/example',
            children: []
          }
        ]
      },
      {
        text: 'Nested',
        href: '/nested',
        children: [
          {
            text: 'Example',
            href: '/nested/example',
            children: []
          },
          {
            text: 'More',
            href: '/nested/more',
            children: [
              {
                text: 'Example',
                href: '/nested/more/example',
                children: []
              }
            ]
          }
        ]
      },
      {
        text: 'Nested with njk',
        href: '/nested-with-njk',
        children: []
      },
      {
        text: 'Simple',
        href: '/simple',
        children: []
      },
      {
        text: 'With njk',
        href: '/with-njk',
        children: []
      }
    ])
  })

  it('rejects relative disk paths', () => {
    assert.throws(() => pageListing('app/views', viewsPath), {
      name: 'TypeError',
      message: 'pageListing path must start with "/"'
    })
  })
})

/**
 * @import { Environment } from 'nunjucks'
 */
