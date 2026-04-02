import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { getDashboardData } from './kis-client'
import { createOrderCancelPreview, createOrderModifyPreview, createOrderPreview, getOrderPreview, submitOrder, submitOrderCancel, submitOrderModify } from './order-client'

const app = express()
const port = Number(process.env.ENGINE_PORT || 4181)

app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'trader-elephant-engine', port })
})

app.get('/api/dashboard', async (req, res) => {
  try {
    const symbol = typeof req.query.symbol === 'string' ? req.query.symbol : undefined
    const data = await getDashboardData(symbol)
    res.json({ ok: true, data })
  } catch (error) {
    res.status(500).json({ ok: false, error: String(error) })
  }
})

app.get('/api/order-preview', async (req, res) => {
  try {
    const symbol = typeof req.query.symbol === 'string' ? req.query.symbol : undefined
    const data = await getOrderPreview(symbol)
    res.json({ ok: true, data })
  } catch (error) {
    res.status(500).json({ ok: false, error: String(error) })
  }
})

app.listen(port, () => {
  console.log(`[투자코끼리 엔진] http://127.0.0.1:${port}`)
})

app.post('/api/order-preview', async (req, res) => {
  try {
    const data = await createOrderPreview(req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ ok: false, error: String(error) })
  }
})

app.post('/api/order-submit', async (req, res) => {
  try {
    const data = await submitOrder(req.body)
    res.json({ ok: true, data })
  } catch (error) {
    res.status(500).json({ ok: false, error: String(error) })
  }
})

app.post('/api/order-modify-preview', async (req, res) => {
  try {
    const data = await createOrderModifyPreview(req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ ok: false, error: String(error) })
  }
})

app.post('/api/order-cancel-preview', async (req, res) => {
  try {
    const data = await createOrderCancelPreview(req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ ok: false, error: String(error) })
  }
})

app.post('/api/order-modify-submit', async (req, res) => {
  try {
    const data = await submitOrderModify(req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ ok: false, error: String(error) })
  }
})

app.post('/api/order-cancel-submit', async (req, res) => {
  try {
    const data = await submitOrderCancel(req.body)
    res.json(data)
  } catch (error) {
    res.status(500).json({ ok: false, error: String(error) })
  }
})
