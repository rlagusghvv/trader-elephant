import type { DashboardPayload } from './types'

export function getMockDashboard(): DashboardPayload {
  return {
    marketStatus: 'live',
    signalLabel: '강함',
    summary: {
      totalValue: 296400,
      totalPnL: -28275,
      totalReturnPct: -8.71,
      holdingsCount: 1,
    },
    holdings: [
      {
        code: '072950',
        name: '빛샘전자',
        quantity: 39,
        avgPrice: 8325,
        currentPrice: 7600,
        pnl: -28275,
        returnPct: -8.71,
      },
    ],
  }
}
