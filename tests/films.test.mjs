import test from 'node:test'
import assert from 'node:assert/strict'
import { validate, filterFilms, samples, today } from '../src/lib/films.js'

test('공백, 길이와 날짜 검증', () => {
  const valid = { ...samples[0], watched: today() }
  assert.deepEqual(validate(valid), {})
  for (const [key, value] of [
    ['title', '  '],
    ['note', '\n'],
    ['note', 'a'.repeat(1501)],
    ['watched', '2025-02-29'],
    ['watched', '9999-01-01'],
    ['genre', ''],
    ['rating', 0],
  ]) {
    assert.ok(validate({ ...valid, [key]: value })[key])
  }
})
test('검색과 좋아요 필터 교집합, 별점 정렬, 원본 보존', () => {
  assert.deepEqual(filterFilms(samples, { query: ' 궤도 ', favorites: true, genre: 'SF' }), [
    samples[0],
  ])
  assert.equal(filterFilms(samples, { query: '여름', favorites: true }).length, 0)
  assert.equal(filterFilms(samples, { query: '', sort: 'rating' })[1].rating, 5)
  assert.equal(samples[1].rating, 4)
})
