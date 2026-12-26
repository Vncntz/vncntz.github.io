import assert from 'node:assert/strict'
import { test } from 'node:test'
import { longestWord, monogram, slug } from './company.ts'

test('a company name becomes a safe file name', () => {
  assert.equal(slug('Tala Bakery'), 'tala-bakery')
  assert.equal(slug('  Niño’s & Co. '), 'ninos-co')
  assert.equal(slug('株式会社'), '株式会社')
  assert.equal(slug('!!!'), 'your-company')
})

test('the logo uses the first letter or number', () => {
  assert.equal(monogram('tala bakery'), 'T')
  assert.equal(monogram('"7 Hills"'), '7')
  assert.equal(monogram('!!!'), '?')
})

test('the longest word sets the size of the name', () => {
  assert.equal(longestWord('Tala Bakery'), 6)
  assert.equal(longestWord('A'), 1)
})
