import assert from 'node:assert/strict'
import { test } from 'node:test'
import { groups } from '../data/shipping.ts'
import { narrowSize, pane, wideRows } from './lattice.ts'

test('every group fits the window, on wide and narrow screens', () => {
  for (const { name, columns, skills } of groups) {
    assert.ok(skills.length > 0, name)
    assert.ok(skills.length <= columns * wideRows, name)
    assert.ok(skills.length <= narrowSize * narrowSize, name)
  }
  assert.equal(
    groups.reduce((sum, { columns }) => sum + columns, 0),
    12,
  )
})

test('no skill is listed twice', () => {
  const ids = groups.flatMap(({ skills }) => skills.map(({ id }) => id))
  assert.equal(new Set(ids).size, ids.length)
})

test('panes fill left to right, then down', () => {
  assert.deepEqual([0, 1, 2].map((n) => pane(n, 2, 3)), [
    [3, 0],
    [4, 0],
    [3, 1],
  ])
})
