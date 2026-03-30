import Parser from 'rss-parser'

const parser = new Parser()

export async function fetchDisclosureFallback(keyword: string) {
  const queries = [
    `${keyword} 전자공시`,
    `${keyword} 공시`,
  ]
  const items = []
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
