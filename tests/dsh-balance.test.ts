import test from 'node:test'
import assert from 'node:assert/strict'
import { qoderMonthlyUsagePercentage } from '../src/dsh/balance.ts'

test('Qoder balance uses the aggregate usage percentage first', () => {
  assert.equal(qoderMonthlyUsagePercentage({
    usage: {
      totalUsagePercentage: 27,
      userQuota: { percentage: 10, unit: 'credits' },
      addOnQuota: { percentage: 50, unit: 'credits' },
    },
  }), 27)
})

test('Qoder balance falls back to quota percentages and clamps to the display range', () => {
  assert.equal(qoderMonthlyUsagePercentage({
    usage: { userQuota: { percentage: 120, unit: 'credits' } },
  }), 100)
  assert.equal(qoderMonthlyUsagePercentage({
    usage: { addOnQuota: { percentage: -5, unit: 'credits' } },
  }), 0)
})

test('Qoder balance rejects accounts without a reported usage percentage', () => {
  assert.throws(() => qoderMonthlyUsagePercentage({}), /did not report a usage percentage/u)
})
