import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import { normaliseSpaces } from './normalise-spaces.js'

describe('normaliseSpaces', () => {
  it('reduces two successive spaces to one', () => {
    assert.equal(normaliseSpaces('sw1a  1aa'), 'sw1a 1aa')
  })

  it('reduces longer groups of spaces to one', () => {
    assert.equal(normaliseSpaces('NHS   England'), 'NHS England')
  })

  it('does not alter text without successive spaces', () => {
    assert.equal(normaliseSpaces('NHS England'), 'NHS England')
  })

  it('does not remove leading or trailing space', () => {
    assert.equal(normaliseSpaces('  NHS England  '), ' NHS England ')
  })
})
