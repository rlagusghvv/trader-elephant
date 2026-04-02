import { getDashboardData } from './kis-client'
import axios from 'axios'

const BASE_REAL = 'https://openapi.koreainvestment.com:9443'
let cachedToken: { value: string; expiresAt: number } | null = null

async function getAccessToken() {
  const now = Date.now()
  if (cachedToken && cachedToken.expiresAt > now + 60_000) return cachedToken.value

  const appkey = process.env.KIS_APP_KEY
  const appsecret = process.env.KIS_APP_SECRET
  const { data } = await axios.post(`${BASE_REAL}/oauth2/tokenP`, {
    grant_type: 'client_credentials', appkey, appsecret,
  }, { headers: { 'content-type': 'application/json' }, timeout: 10000 })

  const token = data?.access_token
  const expiresIn = Number(data?.expires_in || 3600)
  cachedToken = { value: token, expiresAt: now + expiresIn * 1000 }
  return token
}

async function kisPost(path: string, body: any, tr_id: string) {
  const cano = process.env.KIS_ACCOUNT_NO
  const productCode = process.env.KIS_PRODUCT_CODE || '01'
  const appkey = process.env.KIS_APP_KEY
  const appsecret = process.env.KIS_APP_SECRET
  const token = await getAccessToken()
  const payload = { CANO: cano, ACNT_PRDT_CD: productCode, ...body }
  const { data } = await axios.post(`${BASE_REAL}${path}`, payload, {
    headers: { 'content-type': 'application/json', authorization: `Bearer ${token}`, appkey, appsecret, tr_id, custtype: 'P' },
    timeout: 15000,
  })
  return data
}

export async function getOrderPreview(symbol?: string) {
  const dashboard: any = await getDashboardData(symbol)
  const target = (dashboard?.holdings || []).find((item: any) => item.code === symbol) || dashboard?.holdings?.[0]
  if (!target) return { available: false, reason: '보유 종목 없음' }
  return { available: true, symbol: target.code, name: target.name, quantity: target.quantity, currentPrice: target.currentPrice, buyPreset: target.currentPrice, sellPreset: target.currentPrice, status: '주문 연결 준비' }
}

export async function createOrderPreview(input: any) {
  const side = String(input?.side || '').toUpperCase()
  const symbol = String(input?.symbol || '').trim()
  const qty = Number(input?.quantity || 0)
  const price = Number(input?.price || 0)
  if (!symbol || !['BUY', 'SELL'].includes(side) || qty <= 0 || price <= 0) return { ok: false, kind: 'preview', message: '주문 값이 올바르지 않음', status: 'error' }
  return { ok: true, kind: 'preview', status: 'ready', message: `${side === 'BUY' ? '매수' : '매도'} ${symbol} ${qty}주 @ ${price.toLocaleString()}원` }
}

export async function submitOrder(input: any) {
  const side = String(input?.side || '').toUpperCase()
  const tr_id = side === 'BUY' ? 'TTTC0802U' : 'TTTC0801U'
  try {
    const data = await kisPost('/uapi/domestic-stock/v1/trading/order-cash', {
      PDNO: String(input?.symbol || '').trim(),
      ORD_DVSN: '00',
      ORD_QTY: String(Number(input?.quantity || 0)),
      ORD_UNPR: String(Number(input?.price || 0)),
    }, tr_id)
    return { ok: true, kind: 'submit', status: 'done', message: data?.msg1 || '주문 요청 완료', raw: data }
  } catch (error: any) {
    return { ok: false, kind: 'submit', status: 'error', message: error?.response?.data?.msg1 || error?.message || '주문 실패' }
  }
}

export async function createOrderModifyPreview(input: any) {
  return { ok: true, kind: 'modify-preview', status: 'ready', message: `정정 준비: 주문번호 ${input?.orderNo || '-'} / 수량 ${input?.quantity || '-'} / 가격 ${input?.price || '-'}` }
}

export async function createOrderCancelPreview(input: any) {
  return { ok: true, kind: 'cancel-preview', status: 'ready', message: `취소 준비: 주문번호 ${input?.orderNo || '-'}` }
}

export async function submitOrderModify(input: any) {
  try {
    const data = await kisPost('/uapi/domestic-stock/v1/trading/order-rvsecncl', {
      KRX_FWDG_ORD_ORGNO: '',
      ORGN_ODNO: String(input?.orderNo || ''),
      ORD_DVSN: '00',
      RVSE_CNCL_DVSN_CD: '01',
      QTY_ALL_ORD_YN: 'N',
      ORD_QTY: String(Number(input?.quantity || 0)),
      ORD_UNPR: String(Number(input?.price || 0)),
      PDNO: String(input?.symbol || '').trim(),
    }, 'TTTC0803U')
    return { ok: true, kind: 'modify-submit', status: 'done', message: data?.msg1 || '정정 요청 완료', raw: data }
  } catch (error: any) {
    return { ok: false, kind: 'modify-submit', status: 'error', message: error?.response?.data?.msg1 || error?.message || '정정 실패' }
  }
}

export async function submitOrderCancel(input: any) {
  try {
    const data = await kisPost('/uapi/domestic-stock/v1/trading/order-rvsecncl', {
      KRX_FWDG_ORD_ORGNO: '',
      ORGN_ODNO: String(input?.orderNo || ''),
      ORD_DVSN: '00',
      RVSE_CNCL_DVSN_CD: '02',
      QTY_ALL_ORD_YN: 'Y',
      ORD_QTY: '0',
      ORD_UNPR: '0',
      PDNO: String(input?.symbol || '').trim(),
    }, 'TTTC0803U')
    return { ok: true, kind: 'cancel-submit', status: 'done', message: data?.msg1 || '취소 요청 완료', raw: data }
  } catch (error: any) {
    return { ok: false, kind: 'cancel-submit', status: 'error', message: error?.response?.data?.msg1 || error?.message || '취소 실패' }
  }
}
