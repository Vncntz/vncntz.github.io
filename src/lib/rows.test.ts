import assert from 'node:assert/strict'
import { test } from 'node:test'
import { ratio, toRows } from './rows.ts'

const wide = { width: 4, height: 3 }
const tall = { width: 3, height: 4 }
const sizes = (photos: (typeof wide)[], target = 3) => toRows(photos, target).map((row) => row.length)

test('no photos make no rows', () => assert.deepEqual(sizes([]), []))

test('a few photos share one row', () => {
  assert.deepEqual(sizes([wide]), [1])
  assert.deepEqual(sizes([wide, wide]), [2])
  assert.deepEqual(sizes([tall, wide, tall]), [3])
})

test('more photos break into even rows', () => {
  assert.deepEqual(sizes([wide, wide, wide, wide]), [2, 2])
  assert.deepEqual(sizes([wide, wide, wide, wide, wide, wide]), [2, 2, 2])
})

test('every photo is kept, in order, and no row is empty', () => {
  for (let n = 1; n <= 12; n++) {
    const photos = Array.from({ length: n }, (_, i) => ({ ...(i % 3 === 0 ? tall : wide), i }))
    const rows = toRows(photos, 3)
    assert.deepEqual(rows.flat(), photos)
    for (const row of rows) {
      assert.ok(row.length > 0)
      const sum = row.reduce((total, photo) => total + ratio(photo), 0)
      assert.ok(n < 3 || (sum > 1.3 && sum < 5), `row of ${sum} with ${n} photos`)
    }
  }
})
