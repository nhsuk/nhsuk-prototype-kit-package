import assert from 'node:assert/strict'
import { beforeEach, describe, it, mock } from 'node:test'

const confirm = mock.fn(async () => false)
const checkPortStatus = mock.fn(async () => 'closed')
const findAPortNotInUse = mock.fn(async (ports) => ports[0])

mock.module('@inquirer/prompts', {
  namedExports: { confirm }
})

mock.module('portscanner', {
  namedExports: { checkPortStatus, findAPortNotInUse }
})

const { findAvailablePort, getAvailablePort } =
  await import('./find-available-port.js')

describe('findAvailablePort', () => {
  it('should default to port 3000', async () => {
    const port = await findAvailablePort()
    assert.equal(port, 3000)
  })

  it('should return the start port when it is available', async () => {
    const port = await findAvailablePort(3002)
    assert.equal(port, 3002)
  })

  describe('when the start port is in use', () => {
    let /** @type {Mock<Console['error']>} */ error

    beforeEach(() => {
      error = mock.method(console, 'error', () => {})
    })

    beforeEach(() => {
      checkPortStatus.mock.mockImplementation(async () => 'open')
    })

    it('should log an error message when user confirms', async () => {
      confirm.mock.mockImplementationOnce(async () => true)

      await findAvailablePort(3000)

      assert.equal(error.mock.callCount(), 1)
      assert.equal(
        error.mock.calls[0].arguments[0].split('\n')[0],
        'ERROR: Port 3000 in use - you may have another prototype running.'
      )
    })

    it('should return an available port when user confirms', async () => {
      confirm.mock.mockImplementationOnce(async () => true)

      const port = await findAvailablePort(3000)

      assert.equal(port, 4000)
    })

    it('should throw when user declines', async () => {
      confirm.mock.mockImplementationOnce(async () => false)

      await assert.rejects(findAvailablePort(3000), {
        message: 'Port 3000 in use'
      })
    })

    it('should throw when prompt is cancelled', async () => {
      confirm.mock.mockImplementationOnce(async () => {
        throw new Error('User closed the prompt using Ctrl+C')
      })

      await assert.rejects(findAvailablePort(3000), {
        message: 'Port 3000 in use'
      })
    })
  })
})

describe('getAvailablePort', () => {
  it('should avoid port 6000 as this can be blocked by browsers', async () => {
    const port = await getAvailablePort(6000)
    assert.notEqual(port, 6000)
  })

  it('should not return start port below the allowed range', async () => {
    const port = await getAvailablePort(80)
    assert.equal(port, 2000) // Nearest 1000 above 1024
  })

  it('should not return start port above the allowed range', async () => {
    const port = await getAvailablePort(50000)
    assert.equal(port, 49000) // Nearest 1000 below 49151
  })
})

/**
 * @import { Mock } from 'node:test'
 */
