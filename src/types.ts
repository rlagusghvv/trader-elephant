export type PortfolioSummary = {
  totalValue: number
  totalPnL: number
  totalReturnPct: number
  holdingsCount: number
}

export type HoldingItem = {
  code: string
  name: string
  quantity: number
  avgPrice: number
  currentPrice: number
  pnl: number
  returnPct: number
}

export type DashboardPayload = {
  summary: PortfolioSummary
  holdings: HoldingItem[]
  marketStatus: 'live' | 'closed'
  signalLabel: string
}
