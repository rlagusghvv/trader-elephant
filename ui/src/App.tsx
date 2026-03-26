import './App.css'

type SummaryCardProps = {
  label: string
  value: string
  delta?: string
  tone?: 'green' | 'red' | 'blue' | 'neutral'
}

function SummaryCard({ label, value, delta, tone = 'neutral' }: SummaryCardProps) {
  return (
    <div className="summary-card">
      <div className="summary-label">{label}</div>
      <div className="summary-value">{value}</div>
      {delta ? <div className={`summary-delta ${tone}`}>{delta}</div> : null}
    </div>
  )
}

export default function App() {
  return (
    <div className="app-shell">
      <aside className="left-nav">
        <div className="logo-wrap">
          <div className="logo-mark">🐘</div>
          <div>
            <div className="logo-title">투자코끼리</div>
            <div className="logo-sub">AI Trading Workspace</div>
          </div>
        </div>

        <nav className="menu-block">
          <div className="menu-title">MENU</div>
          <button className="menu-item active">Dashboard</button>
          <button className="menu-item">Portfolio</button>
          <button className="menu-item">Watchlist</button>
          <button className="menu-item">Discovery</button>
          <button className="menu-item">Movers AI</button>
          <button className="menu-item">Orders</button>
          <button className="menu-item">Alerts</button>
        </nav>

        <div className="promo-card">
          <div className="promo-title">현호 추천 모드</div>
          <div className="promo-body">외인·기관 동시순매수, 거래량, 유동성, 과열 억제를 기본값으로 적용.</div>
        </div>
      </aside>

      <main className="content-area">
        <header className="hero-card">
          <div className="hero-copy">
            <div className="hero-eyebrow">WELCOME BACK</div>
            <h1>현호 전용 AI HTS, 투자코끼리</h1>
            <p>KIS 기반 실전 트레이딩 화면 위에 뉴스, 공시, 수급, AI 해석을 결합한 차세대 워크스페이스</p>
          </div>
          <div className="hero-side">
            <div className="hero-badge">장중 모드</div>
            <div className="hero-mini-card">
              <div className="hero-mini-label">AI Signal</div>
              <div className="hero-mini-value">Aggressive</div>
            </div>
          </div>
        </header>

        <section className="summary-grid">
          <SummaryCard label="Portfolio Value" value="₩296,400" delta="-8.71% today" tone="red" />
          <SummaryCard label="A-Grade Ideas" value="03" delta="3 active candidates" tone="green" />
          <SummaryCard label="Foreign Net Buy" value="12,540" delta="≈ ₩95M estimated" tone="blue" />
          <SummaryCard label="AI Alerts" value="11" delta="Telegram connected" tone="green" />
        </section>

        <section className="dashboard-grid">
          <div className="glass-card chart-card">
            <div className="card-head">
              <div>
                <div className="card-title">Market Overview</div>
                <div className="card-sub">빛샘전자 · 072950 · 단타/스윙 전환 가능</div>
              </div>
              <div className="soft-pill">스윙점수 76</div>
            </div>

            <div className="chart-board">
              <div className="chart-gradient" />
              <div className="chart-top-meta">
                <span>Box Top 8,420</span>
                <span>MA20 8,110</span>
                <span>MA60 7,780</span>
                <span>VWAP 예정</span>
              </div>
              <div className="chart-line" />
              <div className="chart-bottom-meta">
                <span>KOSPI +1.59%</span>
                <span>KOSDAQ +3.40%</span>
                <span>USDKRW +0.47%</span>
                <span>Program +12.3B</span>
              </div>
            </div>
          </div>

          <div className="glass-card order-card">
            <div className="card-head simple">
              <div className="card-title">Position & Order</div>
              <div className="soft-pill soft">Realtime</div>
            </div>
            <div className="info-list">
              <div className="info-row"><span>보유수량</span><strong>39주</strong></div>
              <div className="info-row"><span>평단</span><strong>8,325</strong></div>
              <div className="info-row"><span>현재가</span><strong className="red">7,600</strong></div>
              <div className="info-row"><span>평가손익</span><strong className="red">-28,275원</strong></div>
              <div className="info-row"><span>외인 순매수</span><strong className="blue">+12,540 / ₩95M</strong></div>
              <div className="info-row"><span>기관 순매수</span><strong className="green">+3,210 / ₩24M</strong></div>
            </div>
            <div className="cta-row">
              <button className="primary-btn">매수</button>
              <button className="ghost-btn">매도</button>
              <button className="ghost-btn">정정</button>
            </div>
          </div>

          <div className="glass-card briefing-card">
            <div className="card-head simple">
              <div className="card-title">Movers AI Briefing</div>
              <div className="soft-pill mint">News + Flow</div>
            </div>
            <div className="briefing-stack">
              <div className="briefing-item">
                <div className="briefing-top">
                  <div className="briefing-name">OCI홀딩스</div>
                  <div className="briefing-badge green">+2.44%</div>
                </div>
                <div className="briefing-desc">뉴스/공시 2건 · 외인/기관 동시 유입 · 거래량 1.9배 · 태양광 섹터 강도 양호</div>
                <div className="briefing-action">돌파 안착 확인 후 접근</div>
              </div>
              <div className="briefing-item soft-bg">
                <div className="briefing-top">
                  <div className="briefing-name">빛샘전자</div>
                  <div className="briefing-badge red">-8.71%</div>
                </div>
                <div className="briefing-desc">급락 구간이지만 눌림목 점수 유지 · 뉴스 단서 약함 · 수급 약화</div>
                <div className="briefing-action">손절선 재확인 / 섣부른 저가매수 금지</div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <aside className="right-rail">
        <div className="profile-card">
          <div className="profile-avatar">H</div>
          <div>
            <div className="profile-name">현호</div>
            <div className="profile-role">Owner · PM · Trader</div>
          </div>
        </div>

        <div className="white-card">
          <div className="rail-title">AI Alert Center</div>
          <div className="rail-stack">
            <div className="rail-item">
              <div className="rail-dot green-dot" />
              <div>
                <div className="rail-item-title">신규 A급 후보</div>
                <div className="rail-item-sub">우리기술 78점</div>
              </div>
            </div>
            <div className="rail-item">
              <div className="rail-dot red-dot" />
              <div>
                <div className="rail-item-title">점수 급락</div>
                <div className="rail-item-sub">빛샘전자 92 → 76</div>
              </div>
            </div>
            <div className="rail-item">
              <div className="rail-dot blue-dot" />
              <div>
                <div className="rail-item-title">급락 반등 후보</div>
                <div className="rail-item-sub">OCI홀딩스</div>
              </div>
            </div>
          </div>
        </div>

        <div className="white-card">
          <div className="rail-title">News & Filings</div>
          <div className="news-stack">
            <div className="news-row"><span className="news-tag">원전</span><span className="news-text">미국 원전 투자 협의 확대</span></div>
            <div className="news-row"><span className="news-tag">반도체</span><span className="news-text">공급망 리포트 발간</span></div>
            <div className="news-row"><span className="news-tag">태양광</span><span className="news-text">비중국 프리미엄 기사</span></div>
          </div>
        </div>
      </aside>
    </div>
  )
}
