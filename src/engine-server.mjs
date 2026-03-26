import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { getDashboardData } from './kis-client.js'

const app = express()
const port = Number(process.env.ENGINE_PORT || 4181)

app.use(cors())
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'trader-elephant-engine', port })
})

app.get('/api/dashboard', async (_req, res) => {
  try {
    const data = await getDashboardData()
    res.json({ ok: true, data })
  } catch (error) {
    res.status(500).json({ ok: false, error: String(error) })
  }
})

app.listen(port, () => {
  console.log(`[투자코끼리 엔진] http://127.0.0.1:${port}`)
})
