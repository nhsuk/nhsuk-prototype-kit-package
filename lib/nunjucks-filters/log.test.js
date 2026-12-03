import assert from 'node:assert/strict'
import { describe, it } from 'node:test'

import nunjucks from 'nunjucks'

import { log } from './log.js'

describe('log', () => {
  const env = new nunjucks.Environment()

  /**
   * @param {unknown} data
   */
  function getOutput(data) {
    return log.call({ env }, data).match(/data-output='([^']*)'/)?.[1]
  }

  it('should log a string', () => {
    const input = 'Hello world'
    const output = '"Hello world"'

    assert.equal(getOutput(input), output)
    assert.equal(JSON.parse(output), input)
  })

  it('should log a boolean (true)', () => {
    const input = true
    const output = 'true'

    assert.equal(getOutput(input), output)
    assert.equal(JSON.parse(output), input)
  })

  it('should log a boolean (false)', () => {
    const input = false
    const output = 'false'

    assert.equal(getOutput(input), output)
    assert.equal(JSON.parse(output), input)
  })

  it('should log an array', () => {
    const input = ['apple', 'banana', 'cherry']
    const output = '["apple","banana","cherry"]'

    assert.equal(getOutput(input), output)
    assert.deepEqual(JSON.parse(output), input)
  })

  it('should log an object', () => {
    const input = {
      patient: {
        name: 'Karen Francis',
        nhsNumber: '999 123 4567',
        address: {
          postcode: 'LS2 5ZN'
        },
        allergies: ['Penicillin']
      }
    }

    const output =
      '{"patient":{"name":"Karen Francis","nhsNumber":"999 123 4567","address":{"postcode":"LS2 5ZN"},"allergies":["Penicillin"]}}'

    assert.equal(getOutput(input), output)
    assert.deepEqual(JSON.parse(output), input)
  })

  it('should log null', () => {
    const input = null
    const output = 'null'

    assert.equal(getOutput(input), output)
    assert.equal(JSON.parse(output), input)
  })

  it('should log undefined as empty string', () => {
    const input = undefined
    const output = '""'

    assert.equal(getOutput(input), output)
  })

  it('should escape HTML characters and single quotes', () => {
    const input = `</script><script>alert('XSS & more')</script>`
    const output =
      '"\\u003c/script\\u003e\\u003cscript\\u003ealert(\\u0027XSS \\u0026 more\\u0027)\\u003c/script\\u003e"'

    assert.equal(getOutput(input), output)
    assert.equal(JSON.parse(output), input)
  })
})
