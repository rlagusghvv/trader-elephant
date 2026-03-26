export type DashboardResponse = {
  ok: boolean
  data: {
    marketStatus: 'live' | 'closed'
    signalLabel: string
    summary: {
      totalValue: number
      totalPnL: number
      totalReturnPct: number
      holdingsCount: number
    }
    holdings: {
      code: string
      name: string
      quantity: number
      avgPrice: number
      currentPrice: number
      pnl: number
      returnPct: number
    }[]
  }
}

export async function fetchDashboard() {
  const res = await fetch('http://127.0.0.1:4181/api/dashboard')
  if (!res.ok) throw new Error('dashboard fetch failed')
  return (await res.json()) as DashboardResponse
}
