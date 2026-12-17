/** Register Qoder's monthly usage with the optional dsh-pet balance API. */

import type { Context } from '@deepseek-ai/cordis'
import type { QoderAccountInfo } from '../qoder/account.ts'
import type { QoderTransport } from '../qoder/transport/index.ts'
import { QODER_PROVIDER_ID } from './provider.ts'

interface QoderBalanceProviderApi {
  balance: {
    register(definition: {
      id: string
      name: string
      timeoutMs: number
      fetch(context: { provider: string }): Promise<{
        ok: true
        provider: string
        shape: 'windows'
        data: { monthly: number }
      }>
    }): () => void
  }
}

export function qoderMonthlyUsagePercentage(account: Pick<QoderAccountInfo, 'usage'>): number {
  const usage = account.usage
  const percentage = usage?.totalUsagePercentage
    ?? usage?.userQuota?.percentage
    ?? usage?.addOnQuota?.percentage
  if (typeof percentage !== 'number' || !Number.isFinite(percentage)) {
    throw new Error('Qoder did not report a usage percentage.')
  }
  return Math.min(100, Math.max(0, percentage))
}

export function bindQoderBalance(
  ctx: Context,
  resolveTransport: () => Pick<QoderTransport, 'readAccount'>,
): void {
  ctx.inject(['petApi7340'], petCtx => {
    const api = petCtx.get('petApi7340') as QoderBalanceProviderApi
    petCtx.effect(() => api.balance.register({
      id: QODER_PROVIDER_ID,
      name: 'Qoder',
      timeoutMs: 20_000,
      async fetch({ provider }) {
        const account = await resolveTransport().readAccount({ force: true })
        return {
          ok: true,
          provider,
          shape: 'windows',
          data: { monthly: qoderMonthlyUsagePercentage(account) },
        }
      },
    }), 'provider-qoder: balance provider')
  })
}
