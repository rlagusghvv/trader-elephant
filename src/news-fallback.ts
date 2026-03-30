import Parser from 'rss-parser'

const parser = new Parser()

export async function fetchNewsFallback(keyword: string) {
  try {
    const feed = await parser.parseURL(`https://news.google.com/rss/search?q=${encodeURIComponent(keyword + ' 주식')}&hl=ko&gl=KR&ceid=KR:ko`)
    return (feed.items || []).slice(0, 5).map((item) => ({
      title: String(item.title || ''),
      link: String(item.link || ''),
      pubDate: String(item.pubDate || ''),
      source: 'Google News',
    }))
  } catch {
    return []
  }
}
