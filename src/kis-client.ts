import axios from 'axios'
import type { DashboardPayload, HoldingItem } from './types'
import { getMockDashboard } from './kis-mock'
import { fetchMarketFallback } from './market-fallback'
import { fetchNewsFallback } from './news-fallback'
import { fetchDisclosureFallback } from './disclosure-fallback'
import { getDefaultWatchlist } from './watchlist'
import { getDiscoveryCandidates } from './discovery'

const BASE_REAL = 'https://openapi.koreainvestment.com:9443'
const BASE_MOCK = 'https://openapivts.koreainvestment.com:29443'

let cachedToken: { value: string; expiresAt: number } | null = null
let cachedDashboard: { value: any; ts: number } | null = null

function useMock() {
  return String(process.env.KIS_MOCK || 'true') !== 'false'
}

function getBaseUrl() {
  return useMock() ? BASE_MOCK : BASE_REAL
}

async function getAccessToken() {
  const now = Date.now()
  if (cachedToken && cachedToken.expiresAt > now + 60_000) return cachedToken.value

  const appKey = process.env.KIS_APP_KEY
  const appSecret = process.env.KIS_APP_SECRET
  if (!appKey || !appSecret) throw new Error('KIS credentials missing')

  const url = `${getBaseUrl()}/oauth2/tokenP`
  const { data } = await axios.post(url, {
    grant_type: 'client_credentials',
    appkey: appKey,
    appsecret: appSecret,
  }, {
    headers: { 'content-type': 'application/json' },
    timeout: 10000,
  })

  const token = data?.access_token
  const expiresIn = Number(data?.expires_in || 3600)
  if (!token) throw new Error('failed to get KIS access token')
  cachedToken = { value: token, expiresAt: now + expiresIn * 1000 }
  return token
}

async function kisGet(path: string, params: Record<string, string>, trId: string) {
  const appKey = process.env.KIS_APP_KEY
  const appSecret = process.env.KIS_APP_SECRET
  const token = await getAccessToken()
  const url = `${getBaseUrl()}${path}`
  const { data } = await axios.get(url, {
    params,
    headers: {
      authorization: `Bearer ${token}`,
      appkey: appKey,
      appsecret: appSecret,
      tr_id: trId,
      custtype: 'P',
    },
    timeout: 15000,
  })
  return data
}

async function fetchBalance(): Promise<HoldingItem[]> {
  const cano = process.env.KIS_ACCOUNT_NO
  const productCode = process.env.KIS_PRODUCT_CODE || '01'
  if (!cano) throw new Error('KIS env missing')

  const data = await kisGet(
    '/uapi/domestic-stock/v1/trading/inquire-balance',
    {
      CANO: cano,
      ACNT_PRDT_CD: productCode,
      AFHR_FLPR_YN: 'N',
      OFL_YN: '',
      INQR_DVSN: '02',
      UNPR_DVSN: '01',
      FUND_STTL_ICLD_YN: 'N',
      FNCG_AMT_AUTO_RDPT_YN: 'N',
      PRCS_DVSN: '01',
      CTX_AREA_FK100: '',
      CTX_AREA_NK100: '',
    },
    'TTTC8434R',
  )

  const rows = Array.isArray(data?.output1) ? data.output1 : []
  return rows
    .filter((row: any) => Number(row.hldg_qty || 0) > 0)
    .map((row: any) => ({
      code: String(row.pdno || ''),
      name: String(row.prdt_name || row.pdno_name || '종목'),
      quantity: Number(row.hldg_qty || 0),
      avgPrice: Number(row.pchs_avg_pric || row.pchs_avg_pric_amt || 0),
      currentPrice: Number(row.prpr || row.now_pric2 || 0),
      pnl: Number(row.evlu_pfls_amt || 0),
      returnPct: Number(row.evlu_pfls_rt || 0),
    }))
}

async function fetchInvestorTrend(code: string, currentPrice = 0) {
  try {
    const data = await kisGet(
      '/uapi/domestic-stock/v1/quotations/inquire-investor',
      {
        FID_COND_MRKT_DIV_CODE: 'J',
        FID_INPUT_ISCD: code,
      },
      'FHKST01010900',
    )
    const rows = Array.isArray(data?.output) ? data.output : []
    const today = rows[0] || {}
    const prev = rows[1] || {}

    const foreignQty = Number(today.frgn_ntby_qty || 0)
    const foreignAmt = Number(today.frgn_ntby_tr_pbmn || 0) * 100000000 || (currentPrice > 0 ? Math.round(foreignQty * currentPrice) : 0)
    const prevForeignQty = Number(prev.frgn_ntby_qty || 0)
    const prevForeignAmt = Number(prev.frgn_ntby_tr_pbmn || 0) * 100000000 || (currentPrice > 0 ? Math.round(prevForeignQty * currentPrice) : 0)

    const orgQty = Number(today.orgn_ntby_qty || 0)
    const orgAmt = Number(today.orgn_ntby_tr_pbmn || 0) * 100000000 || (currentPrice > 0 ? Math.round(orgQty * currentPrice) : 0)
    const prevOrgQty = Number(prev.orgn_ntby_qty || 0)
    const prevOrgAmt = Number(prev.orgn_ntby_tr_pbmn || 0) * 100000000 || (currentPrice > 0 ? Math.round(prevOrgQty * currentPrice) : 0)

    return { foreignQty, foreignAmt, prevForeignQty, prevForeignAmt, orgQty, orgAmt, prevOrgQty, prevOrgAmt }
  } catch {
    return { foreignQty: 0, foreignAmt: 0, prevForeignQty: 0, prevForeignAmt: 0, orgQty: 0, orgAmt: 0, prevOrgQty: 0, prevOrgAmt: 0 }
  }
}


async function fetchRealtimePrice(code: string) {
  try {
    const data = await kisGet(
      '/uapi/domestic-stock/v1/quotations/inquire-price',
      {
        FID_COND_MRKT_DIV_CODE: 'J',
        FID_INPUT_ISCD: code,
      },
      'FHKST01010100',
    )
    const row = data?.output || {}
    return {
      foreignQty: Number(row.frgn_ntby_qty || 0),
      programQty: Number(row.pgtr_ntby_qty || 0),
    }
  } catch {
    return { foreignQty: 0, programQty: 0 }
  }
}

async function fetchDailyChart(code: string) {
  try {
    const data = await kisGet(
      '/uapi/domestic-stock/v1/quotations/inquire-daily-itemchartprice',
      {
        FID_COND_MRKT_DIV_CODE: 'J',
        FID_INPUT_ISCD: code,
        FID_INPUT_DATE_1: '20240101',
        FID_INPUT_DATE_2: '20261231',
        FID_PERIOD_DIV_CODE: 'D',
        FID_ORG_ADJ_PRC: '1',
      },
      'FHKST03010100',
    )
    const rows = Array.isArray(data?.output2) ? data.output2.slice(0, 20) : []
    return rows.map((r: any) => ({
      date: String(r.stck_bsop_date || ''),
      close: Number(r.stck_clpr || 0),
      open: Number(r.stck_oprc || 0),
      high: Number(r.stck_hgpr || 0),
      low: Number(r.stck_lwpr || 0),
      volume: Number(r.acml_vol || 0),
    })).reverse()
  } catch {
    return []
  }
}

function makeAiSummary(first: HoldingItem | undefined, investor: any) {
  if (!first) {
    return {
      title: '종목 없음',
      body: '보유 종목이 없어서 요약할 내용이 없음',
      action: '종목을 선택하면 요약 생성',
    }
  }

  const loss = first.returnPct < 0
  const flowPositive = (investor.foreignQty + investor.orgQty) > 0
  const body = loss
    ? (flowPositive ? '하락 중이지만 수급은 버티는 편' : '하락 중이고 수급도 약한 편')
    : (flowPositive ? '상승 중이고 수급도 같이 들어오는 편' : '상승 중이지만 수급 확인 필요')
  const action = loss
    ? (flowPositive ? '반등 확인 후 대응' : '손절선 먼저 확인')
    : (flowPositive ? '눌림 구간 확인' : '추격보다 확인 우선')

  return {
    title: `${first.name} ${first.returnPct >= 0 ? '+' : ''}${first.returnPct.toFixed(2)}%`,
    body,
    action,
  }
}

function inferMarketStatus() {
  const now = new Date()
  const day = now.getDay()
  const hhmm = now.getHours() * 100 + now.getMinutes()
  const isWeekday = day >= 1 && day <= 5
  return isWeekday && hhmm >= 900 && hhmm < 1530 ? 'live' : 'closed'
}

export async function getDashboardData(selectedSymbol?: string): Promise<DashboardPayload & any> {
  const now = Date.now()
  const cacheKey = selectedSymbol || '__default__'
  if (cachedDashboard && cachedDashboard.ts && (cachedDashboard as any).key === cacheKey && now - cachedDashboard.ts < 4000) return cachedDashboard.value

  if (useMock()) return getMockDashboard() as any

  const holdings = await fetchBalance()
  const market = await fetchMarketFallback()
  const selected = holdings.find((item) => item.code === selectedSymbol) || holdings[0]
  const [investor, chart, realtime, news, disclosures, discovery] = selected ? await Promise.all([
    fetchInvestorTrend(selected.code, selected.currentPrice).catch(() => ({ foreignQty: 0, foreignAmt: 0, prevForeignQty: 0, prevForeignAmt: 0, orgQty: 0, orgAmt: 0, prevOrgQty: 0, prevOrgAmt: 0 })),
    fetchDailyChart(selected.code).catch(() => []),
    fetchRealtimePrice(selected.code).catch(() => ({ foreignQty: 0, programQty: 0 })),
    fetchNewsFallback(selected.name).catch(() => []),
    fetchDisclosureFallback(selected.name).catch(() => []),
    getDiscoveryCandidates().catch(() => []),
  ]) : [{ foreignQty: 0, foreignAmt: 0, prevForeignQty: 0, prevForeignAmt: 0, orgQty: 0, orgAmt: 0, prevOrgQty: 0, prevOrgAmt: 0 }, [], { foreignQty: 0, programQty: 0 }, [], [], []]

  const totalValue = holdings.reduce((sum, h) => sum + h.currentPrice * h.quantity, 0)
  const totalPnL = holdings.reduce((sum, h) => sum + h.pnl, 0)
  const base = totalValue - totalPnL
  const totalReturnPct = base > 0 ? (totalPnL / base) * 100 : 0
  const marketStatus = inferMarketStatus()

  const payload: DashboardPayload & any = {
    marketStatus,
    signalLabel: marketStatus === 'live' ? '실데이터' : '장후 정리',
    selectedSymbol: selected?.code || '',
    summary: {
      totalValue,
      totalPnL,
      totalReturnPct,
      holdingsCount: holdings.length,
    },
    holdings,
    market,
    investor: { ...investor, realtimeForeignQty: realtime.foreignQty, programQty: realtime.programQty },
    chart,
    news,
    disclosures,
    aiSummary: makeAiSummary(selected, investor),
    watchlist: getDefaultWatchlist(),
    discovery,
  }

  cachedDashboard = { value: payload, ts: now, key: cacheKey } as any
  return payload
}
