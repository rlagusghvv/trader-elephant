import Parser from 'rss-parser'
import axios from 'axios'
import AdmZip from 'adm-zip'

const parser = new Parser()
let corpMapCache: Record<string, string> | null = null

async function getCorpMap() {
  if (corpMapCache) return corpMapCache
  const dartKey = process.env.OPEN_DART_API_KEY || process.env.DART_API_KEY
  if (!dartKey) return {}
  try {
    const { data } = await axios.get('https://opendart.fss.or.kr/api/corpCode.xml', {
      params: { crtfc_key: dartKey },
      responseType: 'arraybuffer',
      timeout: 20000,
    })
    const zip = new AdmZip(Buffer.from(data))
    const entry = zip.getEntries()[0]
    const xml = entry.getData().toString('utf-8')
    const map: Record<string, string> = {}
    for (const block of xml.split('<list>').slice(1)) {
      const corpName = (block.match(/<corp_name>(.*?)<\/corp_name>/)?.[1] || '').trim()
      const corpCode = (block.match(/<corp_code>(.*?)<\/corp_code>/)?.[1] || '').trim()
      if (corpName && corpCode) map[corpName] = corpCode
    }
    corpMapCache = map
    return map
  } catch {
    return {}
  }
}

export async function fetchDisclosureFallback(keyword: string) {
  const dartKey = process.env.OPEN_DART_API_KEY || process.env.DART_API_KEY
  if (dartKey) {
    try {
      const corpMap = await getCorpMap()
      const corpCode = corpMap[keyword]
      if (corpCode) {
        const today = new Date()
        const monthStart = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}01`
        const dayEnd = `${today.getFullYear()}${String(today.getMonth() + 1).padStart(2, '0')}${String(today.getDate()).padStart(2, '0')}`
        const { data } = await axios.get('https://opendart.fss.or.kr/api/list.json', {
          params: { crtfc_key: dartKey, corp_code: corpCode, bgn_de: monthStart, end_de: dayEnd, page_count: 10 },
          timeout: 10000,
        })
        const rows = Array.isArray(data?.list) ? data.list : []
        if (rows.length) {
          return rows.slice(0, 4).map((row: any) => ({
            title: row.report_nm,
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
