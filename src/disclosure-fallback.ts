import Parser from 'rss-parser'
import axios from 'axios'

const parser = new Parser()

export async function fetchDisclosureFallback(keyword: string) {
  const dartKey = process.env.OPEN_DART_API_KEY || process.env.DART_API_KEY
  if (dartKey) {
    try {
      const corp = await axios.get('https://opendart.fss.or.kr/api/company.json', {
        params: { crtfc_key: dartKey, corp_name: keyword },
        timeout: 10000,
      })
      const corpCode = corp.data?.corp_code
      if (corpCode) {
        const today = new Date()
        const from = `${today.getFullYear()}${String(today.getMonth()+1).padStart(2,'0')}01`
        const to = `${today.getFullYear()}${String(today.getMonth()+1).padStart(2,'0')}${String(today.getDate()).padStart(2,'0')}`
        const list = await axios.get('https://opendart.fss.or.kr/api/list.json', {
          params: { crtfc_key: dartKey, corp_code: corpCode, bgn_de: from, end_de: to, page_count: 5 },
          timeout: 10000,
        })
        const rows = Array.isArray(list.data?.list) ? list.data.list : []
        if (rows.length) {
          return rows.slice(0, 4).map((row: any) => ({
            title: `${row.report_nm}`,
            date: row.rcept_dt,
            source: 'OpenDart',
            link: `https://dart.fss.or.kr/dsaf001/main.do?rcpNo=${row.rcept_no}`,
          }))
        }
      }
    } catch {}
  }

  const queries = [`${keyword} 전자공시`, `${keyword} 공시`]
  const items: any[] = []
  for (const q of queries) {
    try {
      const feed = await parser.parseURL(`https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=ko&gl=KR&ceid=KR:ko`)
      for (const item of (feed.items || []).slice(0, 3)) {
        items.push({
          title: String(item.title || ''),
          date: String(item.pubDate || '').slice(0, 16),
          source: '공시 대체',
          link: String(item.link || ''),
        })
      }
    } catch {}
  }
  return items.slice(0, 4)
}
