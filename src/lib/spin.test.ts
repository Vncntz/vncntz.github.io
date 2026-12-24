import assert from 'node:assert/strict'
import { test } from 'node:test'
import { restingTurn } from './spin.ts'

test('a coin let go slowly falls back to the nearest face', () => {
  assert.equal(restingTurn(70, 0), 0)
  assert.equal(restingTurn(110, 0), 180)
  assert.equal(restingTurn(-110, 0), -180)
})

test('a flick carries it round, and it still stops on a face', () => {
  const stop = restingTurn(40, 2400)
  assert.ok(stop >= 720)
  assert.equal(stop % 180, 0)
  assert.equal(restingTurn(-40, -2400), -stop)
})
