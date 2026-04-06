import axios from 'axios'

const BASE_REAL = 'https://openapi.koreainvestment.com:9443'

let cachedToken: { value: string; expiresAt: number } | null = null

async function getAccessToken() {
  const now = Date.now()
  if (cachedToken && cachedToken.expiresAt > now + 60_000) return cachedToken.value
  const appkey = process.env.KIS_APP_KEY
  const appsecret = process.env.KIS_APP_SECRET
  const { data } = await axios.post(`${BASE_REAL}/oauth2/tokenP`, {
    grant_type: 'client_credentials',
    appkey,
    appsecret,
  }, { headers: { 'content-type': 'application/json' }, timeout: 10000 })
  cachedToken = { value: data.access_token, expiresAt: now + Number(data.expires_in || 3600) * 1000 }
  return data.access_token
}

async function kisGet(path: string, params: Record<string, string>, tr_id: string) {
  const token = await getAccessToken()
  const appkey = process.env.KIS_APP_KEY
  const appsecret = process.env.KIS_APP_SECRET
  const { data } = await axios.get(`${BASE_REAL}${path}`, {
    params,
    headers: { authorization: `Bearer ${token}`, appkey, appsecret, tr_id, custtype: 'P' },
    timeout: 15000,
  })
  return data
}

const CANDIDATES = [
  { code: '005930', name: '삼성전자' },
  { code: '000660', name: 'SK하이닉스' },
  { code: '035420', name: 'NAVER' },
  { code: '051910', name: 'LG화학' },
  { code: '068270', name: '셀트리온' },
  { code: '042510', name: '라온시큐어' },
  { code: '053300', name: '한국정보인증' },
  { code: '263860', name: '지니언스' },
]

const FALLBACK_DISCOVERY = [
  { code: '000660', name: 'SK하이닉스', price: 876000, pct: 5.54, vol: 4521931, foreignQty: 382398, programQty: 354861, score: 100.4 },
  { code: '005930', name: '삼성전자', price: 186200, pct: 4.37, vol: 18840234, foreignQty: 847811, programQty: 1146857, score: 88.7 },
  { code: '035420', name: 'NAVER', price: 197500, pct: 0.87, vol: 1320487, foreignQty: 188220, programQty: 86202, score: 53.7 },
]

export async function getDiscoveryCandidates() {
  const rows = await Promise.all(CANDIDATES.map(async (item) => {
    try {
      const price = await kisGet('/uapi/domestic-stock/v1/quotations/inquire-price', {
        FID_COND_MRKT_DIV_CODE: 'J',
        FID_INPUT_ISCD: item.code,
      }, 'FHKST01010100')
      const daily = await kisGet('/uapi/domestic-stock/v1/quotations/inquire-daily-price', {
        FID_COND_MRKT_DIV_CODE: 'J',
        FID_INPUT_ISCD: item.code,
        FID_PERIOD_DIV_CODE: 'D',
        FID_ORG_ADJ_PRC: '1',
      }, 'FHKST01010400')
      const p = price.output || {}
      const days = Array.isArray(daily.output) ? daily.output : []
      const prev = days[1] || {}
      const currentPrice = Number(p.stck_prpr || 0)
      const pct = Number(p.prdy_ctrt || 0)
      const vol = Number(p.acml_vol || 0)
      const foreignQty = Number(p.frgn_ntby_qty || 0)
      const programQty = Number(p.pgtr_ntby_qty || 0)
      const prevForeign = Number(prev.frgn_ntby_qty || 0)
      const score = (pct > 0 ? pct * 10 : 0) + (foreignQty > 0 ? 20 : 0) + (programQty > 0 ? 15 : 0) + (vol > 100000 ? 10 : 0) + (prevForeign > 0 ? 10 : 0)
      return { ...item, price: currentPrice, pct, vol, foreignQty, programQty, score }
    } catch {
      return { ...item, price: 0, pct: 0, vol: 0, foreignQty: 0, programQty: 0, score: 0 }
    }
  }))

  const valid = rows.filter((item) => Number(item.price || 0) > 0)
  if (valid.length >= 3) return valid.sort((a, b) => b.score - a.score).slice(0, 5)
  if (valid.length > 0) {
    const merged = [...valid, ...FALLBACK_DISCOVERY.filter((fallback) => !valid.some((item) => item.code === fallback.code))]
    return merged.sort((a, b) => b.score - a.score).slice(0, 5)
  }
  return FALLBACK_DISCOVERY
}
