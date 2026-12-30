import test from 'node:test'
import assert from 'node:assert/strict'
import { challengeEndDate, dateOnChallengeDay } from '../src/utils/challengeDates.ts'

test('end date includes the first day and crosses months or years', () => {
  assert.equal(challengeEndDate('2027-01-01', 7), '2027-01-07')
  assert.equal(challengeEndDate('2027-01-31', 2), '2027-02-01')
  assert.equal(challengeEndDate('2027-12-31', 2), '2028-01-01')
  assert.equal(challengeEndDate('2028-02-28', 2), '2028-02-29')
  assert.equal(dateOnChallengeDay('2027-01-01', 1), '2027-01-01')
})
test('bad dates and invalid duration have no end date', () => {
  assert.equal(challengeEndDate('', 7), '')
  assert.equal(challengeEndDate('2027-02-30', 7), '')
  assert.equal(challengeEndDate('2027-01-01', 0), '')
  assert.equal(challengeEndDate('2027-01-01', 1.5), '')
})
