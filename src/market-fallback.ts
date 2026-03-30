import axios from 'axios'

export async function fetchMarketFallback() {
  try {
    const [kospi, kosdaq, usdkrw] = await Promise.all([
      axios.get('https://query1.finance.yahoo.com/v8/finance/chart/%5EKS11', { timeout: 10000 }),
      axios.get('https://query1.finance.yahoo.com/v8/finance/chart/%5EKQ11', { timeout: 10000 }),
      axios.get('https://query1.finance.yahoo.com/v8/finance/chart/KRW=X', { timeout: 10000 }),
    ])

    function parse(res: any, name: string) {
      const meta = res?.data?.chart?.result?.[0]?.meta || {}
      const regular = Number(meta.regularMarketPrice || 0)
      const prev = Number(meta.chartPreviousClose || 0)
      const pct = prev > 0 ? ((regular - prev) / prev) * 100 : 0
      return { name, value: regular, changePct: pct }
    }

    return {
      kospi: parse(kospi, '코스피'),
      kosdaq: parse(kosdaq, '코스닥'),
      usdkrw: parse(usdkrw, '환율'),
    }
  } catch {
    return {
      kospi: { name: '코스피', value: 0, changePct: 0 },
      kosdaq: { name: '코스닥', value: 0, changePct: 0 },
      usdkrw: { name: '환율', value: 0, changePct: 0 },
    }
  }
}
