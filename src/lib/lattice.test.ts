import assert from 'node:assert/strict'
import { test } from 'node:test'
import { stages } from '../data/shipping.ts'
import { narrow, panes, wide } from './lattice.ts'

test('every skill has a pane, on wide and narrow screens', () => {
  for (const patterns of [wide, narrow]) {
    assert.equal(patterns.length, stages.length)
    patterns.forEach((pattern, stage) => {
      assert.equal(panes(pattern).length, stages[stage]!.skills.length, stages[stage]!.name)
      assert.equal(new Set(pattern.map((line) => line.length)).size, 1)
    })
  }
})

test('every stage has a stop, so scrolling reaches it', () => {
  for (const stage of stages) assert.ok(stage.skills.some((skill) => skill.stop), stage.name)
})

test('panes are read left to right, then down', () => {
  assert.deepEqual(panes(['.#', '##'], 3), [
    [4, 0],
    [3, 1],
    [4, 1],
  ])
})
