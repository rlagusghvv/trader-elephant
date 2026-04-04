import 'dotenv/config'
import { getDiscoveryCandidates } from './discovery'
import { fetchMarketFallback } from './market-fallback'
import { fetchNewsFallback } from './news-fallback'

function formatSignedPct(value: number) {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(2)}%`
}

function calcGuide(price: number, pct: number, score: number) {
  if (!price || price <= 0) {
    return {
      buyRange: '시세 확인 필요',
      stop: '확인 필요',
      target: '확인 필요',
    }
  }

  const entryLow = Math.round(price * (pct >= 3 ? 0.985 : 0.99))
  const entryHigh = Math.round(price * 1.005)
  const stop = Math.round(price * (score >= 40 ? 0.97 : 0.965))
  const target1 = Math.round(price * (score >= 45 ? 1.05 : 1.04))
  const target2 = Math.round(price * (score >= 45 ? 1.085 : 1.07))

  return {
    buyRange: `${entryLow.toLocaleString()} ~ ${entryHigh.toLocaleString()}원`,
    stop: `${stop.toLocaleString()}원`,
    target: `${target1.toLocaleString()} / ${target2.toLocaleString()}원`,
  }
}

function makeReason(item: any) {
  const reasons: string[] = []
  if ((item.pct || 0) > 0) reasons.push(`등락률 ${formatSignedPct(item.pct)}`)
  if ((item.foreignQty || 0) > 0) reasons.push(`외인 +${Number(item.foreignQty).toLocaleString()}`)
  if ((item.programQty || 0) > 0) reasons.push(`프로그램 +${Number(item.programQty).toLocaleString()}`)
  if ((item.vol || 0) > 100000) reasons.push(`거래량 ${Number(item.vol).toLocaleString()}`)
  if (!reasons.length) reasons.push('거래대금/수급 체크 필요')
  return reasons.slice(0, 3).join(' · ')
}

function makeMarketSummary(market: any) {
  const lines = [
    `- 코스피 ${formatSignedPct(market.kospi.changePct)} / 코스닥 ${formatSignedPct(market.kosdaq.changePct)}`,
    `- 환율 ${market.usdkrw?.value?.toLocaleString?.() || 0}원 (${formatSignedPct(market.usdkrw?.changePct || 0)})`,
  ]

  if (market.kosdaq.changePct > market.kospi.changePct) {
    lines.push('- 중소형/테마주 상대강도 확인')
  } else {
    lines.push('- 대형주 중심 흐름 우선 체크')
  }
  return lines.join('\n')
}

export async function buildTelegramBriefing() {
  const [market, picks, macroNews] = await Promise.all([
    fetchMarketFallback(),
    getDiscoveryCandidates(),
    fetchNewsFallback('코스피 OR 코스닥'),
  ])

  const topPicks = (picks || []).slice(0, 3)
  const today = new Intl.DateTimeFormat('ko-KR', { month: 'long', day: 'numeric', weekday: 'short', timeZone: 'Asia/Seoul' }).format(new Date())

  const lines: string[] = []
  lines.push(`📈 투자코끼리 장전 브리핑 (${today})`)
  lines.push('')
  lines.push('**시장 요약**')
  lines.push(makeMarketSummary(market))
  lines.push('')

  if (macroNews?.length) {
    lines.push('**체크 뉴스**')
    macroNews.slice(0, 2).forEach((news: any) => {
      lines.push(`- ${news.title}`)
    })
    lines.push('')
  }

  lines.push('**오늘 볼 후보 3종**')
  if (!topPicks.length) {
    lines.push('- 후보 계산 실패: 데이터 연결 상태 확인 필요')
  } else {
    topPicks.forEach((item: any, index: number) => {
      const guide = calcGuide(item.price, item.pct, item.score)
      lines.push(`${index + 1}. ${item.name} (${item.code})`)
      lines.push(`   - 이유: ${makeReason(item)}`)
      lines.push(`   - 현재가: ${Number(item.price || 0).toLocaleString()}원 / 점수: ${item.score}`)
      lines.push(`   - 진입: ${guide.buyRange}`)
      lines.push(`   - 손절: ${guide.stop}`)
      lines.push(`   - 목표: ${guide.target}`)
    })
  }

  lines.push('')
  lines.push('**운영 메모**')
  lines.push('- 시초가 과열이면 추격 금지, 첫 눌림 확인 후 대응')
  lines.push('- 추천은 참고용이고 실제 진입은 호가/체결 확인 후 결정')

  return lines.join('\n')
}

if (require.main === module) {
  buildTelegramBriefing().then((text) => {
    process.stdout.write(text)
  }).catch((error) => {
    console.error(error)
    process.exit(1)
  })
}
