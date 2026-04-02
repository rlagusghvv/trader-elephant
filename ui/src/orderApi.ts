const BASE = (import.meta as any).env?.VITE_ENGINE_BASE_URL || 'http://127.0.0.1:4981'

export type OrderPreviewResponse = {
  ok: boolean
  data?: {
    available: boolean
    reason?: string
    symbol?: string
    name?: string
    quantity?: number
    currentPrice?: number
    buyPreset?: number
    sellPreset?: number
    status?: string
  }
}

export async function fetchOrderPreview(symbol?: string) {
  const query = symbol ? `?symbol=${encodeURIComponent(symbol)}` : ''
  const res = await fetch(`${BASE}/api/order-preview${query}`)
  if (!res.ok) throw new Error('order preview fetch failed')
  return (await res.json()) as OrderPreviewResponse
}

export async function createOrderPreview(input: { side: 'BUY' | 'SELL'; symbol: string; quantity: number; price: number }) {
  const res = await fetch(`${BASE}/api/order-preview`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) })
  return await res.json()
}

export async function submitOrder(input: { side: 'BUY' | 'SELL'; symbol: string; quantity: number; price: number }) {
  const res = await fetch(`${BASE}/api/order-submit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) })
  return await res.json()
}

export async function previewModifyOrder(input: { orderNo: string; quantity: number; price: number }) {
  const res = await fetch(`${BASE}/api/order-modify-preview`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) })
  return await res.json()
}

export async function previewCancelOrder(input: { orderNo: string }) {
  const res = await fetch(`${BASE}/api/order-cancel-preview`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) })
  return await res.json()
}

export async function submitModifyOrder(input: { orderNo: string; symbol: string; quantity: number; price: number }) {
  const res = await fetch(`${BASE}/api/order-modify-submit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) })
  return await res.json()
}

export async function submitCancelOrder(input: { orderNo: string; symbol: string }) {
  const res = await fetch(`${BASE}/api/order-cancel-submit`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) })
  return await res.json()
}
