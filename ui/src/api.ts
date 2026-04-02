const BASE = (import.meta as any).env?.VITE_ENGINE_BASE_URL || 'http://127.0.0.1:4981'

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
    market?: {
      kospi: { name: string; value: number; changePct: number }
      kosdaq: { name: string; value: number; changePct: number }
      usdkrw?: { name: string; value: number; changePct: number }
    }
    selectedSymbol?: string
    investor?: {
      foreignQty: number
      foreignAmt: number
      prevForeignQty?: number
      prevForeignAmt?: number
      realtimeForeignQty?: number
      programQty?: number
      orgQty: number
      orgAmt: number
      prevOrgQty?: number
      prevOrgAmt?: number
    }
    aiSummary?: { title: string; body: string; action: string }
    news?: { title: string; link: string; pubDate: string; source: string }[]
    disclosures?: { title: string; date: string; source: string; link?: string }[]
    discovery?: { code: string; name: string; price: number; pct: number; vol: number; foreignQty: number; programQty: number; score: number }[]
    chart?: { date: string; close: number; open: number; high: number; low: number; volume: number }[]
    holdings: { code: string; name: string; quantity: number; avgPrice: number; currentPrice: number; pnl: number; returnPct: number }[]
    watchlist?: { code: string; name: string }[]
  }
}

export async function fetchDashboard(symbol?: string) {
  const query = symbol ? `?symbol=${encodeURIComponent(symbol)}` : ''
  const res = await fetch(`${BASE}/api/dashboard${query}`)
  if (!res.ok) throw new Error('dashboard fetch failed')
  return (await res.json()) as DashboardResponse
}
