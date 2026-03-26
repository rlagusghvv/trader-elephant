import { useEffect, useState } from 'react'
import { fetchDashboard } from './api'
import './App.css'

type InfoCardProps = {
  title: string
  value: string
  note: string
  tone?: 'green' | 'red' | 'blue'
}

function InfoCard({ title, value, note, tone = 'blue' }: InfoCardProps) {
  return (
    <div className="info-card">
      <div className="info-title">{title}</div>
      <div className={`info-value ${tone}`}>{value}</div>
      <div className="info-note">{note}</div>
    </div>
  )
}

function NavItem({ label, active = false, tip }: { label: string; active?: boolean; tip: string }) {
  return (
    <button className={`nav-item ${active ? 'active' : ''}`}>
      <span>{label}</span>
      <span className="tooltip">{tip}</span>
    </button>
  )
}

export default function App() {
  const [dashboard, setDashboard] = useState<any>(null)

  useEffect(() => {
    fetchDashboard().then((res) => {
      if (res.ok) setDashboard(res.data)
    }).catch(() => {})
  }, [])

  const summary = dashboard?.summary
  const firstHolding = dashboard?.holdings?.[0]
  const signalLabel = dashboard?.signalLabel || '강함'

  return (
    <div className="app-shell">
      <aside className="left-nav">
        <div className="brand-block">
          <div className="brand-icon">🐘</div>
          <div>
            <div className="brand-title">투자코끼리</div>
            <div className="brand-sub">내 투자 화면</div>
          </div>
        </div>

        <div className="nav-group">
          <div className="nav-caption">메뉴</div>
          <NavItem label="대시보드" active tip="전체 흐름을 한 번에 봄" />
          <NavItem label="보유 종목" tip="내 종목과 손익을 봄" />
          <NavItem label="관심 종목" tip="관심 종목만 모아 봄" />
          <NavItem label="새 종목" tip="새로 볼 후보를 찾음" />
          <NavItem label="급등락" tip="급등·급락 이유를 봄" />
          <NavItem label="주문" tip="매수·매도 주문을 넣음" />
          <NavItem label="알림" tip="중요 신호를 모아 봄" />
        </div>
      </aside>

      <main className="content-area">
        <header className="hero-card">
          <div className="hero-copy">
            <div className="hero-kicker">오늘 시장</div>
            <h1>현호 전용 투자 화면</h1>
            <p>시세, 보유 종목, 뉴스, AI 해석을 한 번에 보는 화면</p>
          </div>
          <div className="hero-side">
            <div className="mode-pill">{dashboard?.marketStatus === 'closed' ? '장후' : '장중'}</div>
            <div className="signal-card">
              <span>시장 보기</span>
              <strong>{signalLabel}</strong>
            </div>
          </div>
        </header>

        <section className="stats-grid">
          <InfoCard title="총 평가" value={summary ? `₩${summary.totalValue.toLocaleString()}` : '불러오는 중'} note={summary ? `오늘 ${summary.totalReturnPct.toFixed(2)}%` : '잠시만'} tone="red" />
          <InfoCard title="보유 종목" value={summary ? `${summary.holdingsCount}개` : '-'} note="현재 보유 기준" tone="green" />
          <InfoCard title="외인 순매수" value={firstHolding ? '12,540' : '-'} note={firstHolding ? '약 9.5천만원' : '연동 대기'} tone="blue" />
          <InfoCard title="알림" value="11개" note="텔레그램 연결" tone="green" />
        </section>

        <section className="main-grid">
          <div className="card chart-card">
            <div className="card-head">
              <div>
                <div className="card-title">시장 보기</div>
                <div className="card-meta">{firstHolding ? `${firstHolding.name} · ${firstHolding.code}` : '종목 연결 대기'}</div>
              </div>
              <div className="score-pill">점수 76</div>
            </div>

            <div className="chart-box">
              <div className="chart-top-row">
                <span>박스 8,420</span>
                <span>20일선 8,110</span>
                <span>60일선 7,780</span>
                <span>VWAP</span>
              </div>
              <div className="chart-visual" />
              <div className="chart-bottom-row">
                <span>코스피 +1.59%</span>
                <span>코스닥 +3.40%</span>
                <span>환율 +0.47%</span>
                <span>프로그램 +12.3B</span>
              </div>
            </div>
          </div>

          <div className="card position-card">
            <div className="card-head compact">
              <div className="card-title">보유 종목</div>
              <div className="sub-pill">실시간</div>
            </div>

            <div className="info-grid">
              <div className="info-item"><span>수량</span><strong>{firstHolding ? `${firstHolding.quantity}주` : '-'}</strong></div>
              <div className="info-item"><span>평단</span><strong>{firstHolding ? firstHolding.avgPrice.toLocaleString() : '-'}</strong></div>
              <div className="info-item"><span>현재가</span><strong className="red">{firstHolding ? firstHolding.currentPrice.toLocaleString() : '-'}</strong></div>
              <div className="info-item"><span>손익</span><strong className="red">{firstHolding ? `${firstHolding.pnl.toLocaleString()}원` : '-'}</strong></div>
              <div className="info-item"><span>외인</span><strong className="blue">+12,540 · 9.5천만</strong></div>
              <div className="info-item"><span>기관</span><strong className="green">+3,210 · 2.4천만</strong></div>
            </div>

            <div className="button-row">
              <button className="primary-btn">매수</button>
              <button className="secondary-btn">매도</button>
              <button className="secondary-btn">정정</button>
            </div>
          </div>

          <div className="card briefing-card">
            <div className="card-head compact">
              <div className="card-title">AI 요약</div>
              <div className="sub-pill mint">뉴스+수급</div>
            </div>

            <div className="brief-item">
              <div className="brief-top">
                <strong>OCI홀딩스</strong>
                <span className="tag green">+2.44%</span>
              </div>
              <p>뉴스 2건, 외인·기관 유입, 거래량 증가</p>
              <div className="brief-action">돌파 안착 확인</div>
            </div>

            <div className="brief-item soft">
              <div className="brief-top">
                <strong>빛샘전자</strong>
                <span className="tag red">-8.71%</span>
              </div>
              <p>급락 구간, 뉴스 약함, 수급 약화</p>
              <div className="brief-action">손절선 다시 보기</div>
            </div>
          </div>
        </section>
      </main>

      <aside className="right-rail">
        <div className="profile-card">
          <div className="profile-icon">H</div>
          <div>
            <div className="profile-name">현호</div>
            <div className="profile-sub">오너 · PM · 트레이더</div>
          </div>
        </div>

        <div className="side-card">
          <div className="side-title">알림</div>
          <div className="side-list">
            <div className="side-row"><span className="dot green" />우리기술 78점</div>
            <div className="side-row"><span className="dot red" />빛샘전자 92→76</div>
            <div className="side-row"><span className="dot blue" />OCI홀딩스 반등</div>
          </div>
        </div>

        <div className="side-card">
          <div className="side-title">뉴스</div>
          <div className="news-list">
            <div className="news-item"><span className="chip">원전</span><span>미국 원전 투자 확대</span></div>
            <div className="news-item"><span className="chip">반도체</span><span>공급망 리포트 발표</span></div>
            <div className="news-item"><span className="chip">태양광</span><span>비중국 프리미엄 기사</span></div>
          </div>
        </div>
      </aside>
    </div>
  )
}
