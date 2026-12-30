import test from 'node:test'
import assert from 'node:assert/strict'
import { initialManualTaskForm } from '../src/types/task.ts'
import { validateManualTask, buildManualTask, manualTaskToForm } from '../src/utils/manualTaskValidation.ts'
import { toTaskPayload, fromSavedTask } from '../src/utils/taskApiMapping.ts'
import { countTaskOccurrences, getTaskStartDay } from '../src/utils/manualTaskSchedule.ts'

const form = { ...initialManualTaskForm, title: 'קריאה' }
test('daily execution: initial day, no measurement or repetition count', () => {
  assert.deepEqual(validateManualTask(form, { durationDays: 14 }), {})
  const payload = toTaskPayload(buildManualTask(form))
  assert.equal(payload.day_number, 1)
  assert.equal(payload.frequency, 'daily')
  assert.equal(payload.frequency_count, null)
  assert.equal(payload.measurement_unit, null)
})
test('quantitative weekly: zero target, specific week, saved round trip', () => {
  const input = { ...form, kind: 'quantitative', unit: 'עמודים', target: '0', frequency: 'weekly', timesPerWeek: '3', startTiming: 'specificWeek', specificWeek: '2' }
  assert.deepEqual(validateManualTask(input, { durationDays: 16 }), {})
  const task = buildManualTask(input)
  const payload = toTaskPayload(task)
  assert.equal(payload.day_number, null)
  assert.equal(payload.week_number, 2)
  assert.equal(payload.target_value, 0)
  assert.equal(payload.frequency_count, 3)
  const restored = fromSavedTask({ ...payload, id: 'server-id', challenge_id: 'challenge-id' })
  assert.equal(restored.id, 'server-id')
  assert.deepEqual(manualTaskToForm(restored), input)
  assert.equal(getTaskStartDay(restored), 8)
  assert.equal(countTaskOccurrences(restored, 16), 5)
})
test('whole challenge: single occurrence, starting day and remaining duration validation', () => {
  const input = { ...form, frequency: 'challenge', timesDuringChallenge: '1', startTiming: 'specificDay', specificDay: '9' }
  assert.deepEqual(validateManualTask(input, { durationDays: 10 }), {})
  assert.equal(toTaskPayload(buildManualTask(input)).frequency_count, 1)
  assert.ok(validateManualTask({ ...input, timesDuringChallenge: '3' }, { durationDays: 10 }).timesDuringChallenge)
  assert.ok(validateManualTask(input, { durationDays: 8 }).specificDay)
})
test('invalid title, unit, negative target, weekly count and day', () => {
  const errors = validateManualTask({ ...form, title: ' ', kind: 'quantitative', target: '-1', frequency: 'weekly', timesPerWeek: '8', startTiming: 'specificDay', specificDay: '15' }, { durationDays: 14 })
  for (const field of ['title', 'unit', 'target', 'timesPerWeek', 'specificDay']) assert.ok(errors[field], field)
})

test('fixed-day one-time task is distinct from a flexible challenge count', () => {
  const input = { ...form, frequency: 'once', startTiming: 'specificDay', specificDay: '1' }
  assert.deepEqual(validateManualTask(input, { durationDays: 14 }), {})
  const task = buildManualTask(input)
  const payload = toTaskPayload(task)
  assert.equal(payload.frequency, 'once')
  assert.equal(payload.day_number, 1)
  assert.equal(payload.frequency_count, null)
  const restored = fromSavedTask({ ...payload, id: 'server-id', challenge_id: 'challenge-id' })
  assert.equal(restored.frequency, 'once')
  assert.equal(restored.startTiming, 'specificDay')
  assert.equal(countTaskOccurrences(restored, 14), 1)
  assert.ok(validateManualTask({ ...input, specificDay: '15' }, { durationDays: 14 }).specificDay)
})
