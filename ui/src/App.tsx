import './App.css'

type StatCardProps = {
  label: string
  value: string
  hint: string
  tone?: 'green' | 'red' | 'blue'
}

function StatCard({ label, value, hint, tone = 'blue' }: StatCardProps) {
  return (
    <div className="stat-card">
      <div className="stat-label">{label}</div>
      <div className={`stat-value ${tone}`}>{value}</div>
      <div className="stat-hint">{hint}</div>
    </div>
  )
}

export default function App() {
  return (
    <div className="app-shell">
      <aside className="left-nav">
        <div className="brand-block">
          <div className="brand-icon">🐘</div>
          <div>
            <div className="brand-title">투자코끼리</div>
            <div className="brand-sub">AI Trading Workspace</div>
          </div>
        </div>

        <div className="nav-group">
          <div className="nav-caption">MENU</div>
          <button className="nav-item active">Dashboard</button>
          <button className="nav-item">Portfolio</button>
          <button className="nav-item">Watchlist</button>
          <button className="nav-item">Discovery</button>
          <button className="nav-item">Movers AI</button>
          <button className="nav-item">Orders</button>
          <button className="nav-item">Alerts</button>
        </div>

        <div className="focus-card">
          <div className="focus-title">현호 추천</div>
          <div className="focus-text">외인·기관 동시순매수, 거래량, 유동성 중심.</div>
        </div>
      </aside>

      <main className="content-area">
        <header className="hero-card">
          <div className="hero-copy">
            <div className="hero-kicker">WELCOME BACK</div>
            <h1>현호 전용 AI HTS</h1>
            <p>실시간 시세, 포지션, 뉴스, AI 해석을 한 화면에 정리한 투자 워크스페이스</p>
          </div>
          <div className="hero-side">
            <div className="mode-pill">장중 모드</div>
            <div className="signal-card">
              <span>AI Signal</span>
              <strong>Aggressive</strong>
            </div>
          </div>
        </header>

        <section className="stats-grid">
          <StatCard label="Portfolio" value="₩296,400" hint="-8.71% today" tone="red" />
          <StatCard label="A-Grade" value="03" hint="active ideas" tone="green" />
          <StatCard label="Foreign" value="12,540" hint="≈ ₩95M" tone="blue" />
          <StatCard label="Alerts" value="11" hint="Telegram on" tone="green" />
        </section>

        <section className="main-grid">
          <div className="card chart-card">
            <div className="card-head">
              <div>
                <div className="card-title">Market Overview</div>
                <div className="card-meta">빛샘전자 · 072950</div>
              </div>
              <div className="score-pill">76점</div>
            </div>

            <div className="chart-box">
              <div className="chart-top-row">
                <span>Box 8,420</span>
                <span>MA20 8,110</span>
                <span>MA60 7,780</span>
                <span>VWAP</span>
              </div>
              <div className="chart-visual" />
              <div className="chart-bottom-row">
                <span>KOSPI +1.59%</span>
                <span>KOSDAQ +3.40%</span>
                <span>USDKRW +0.47%</span>
                <span>Program +12.3B</span>
              </div>
            </div>
          </div>

          <div className="card position-card">
            <div className="card-head compact">
              <div className="card-title">Position</div>
              <div className="sub-pill">Realtime</div>
            </div>

            <div className="info-grid">
              <div className="info-item"><span>보유수량</span><strong>39주</strong></div>
              <div className="info-item"><span>평단</span><strong>8,325</strong></div>
              <div className="info-item"><span>현재가</span><strong className="red">7,600</strong></div>
              <div className="info-item"><span>손익</span><strong className="red">-28,275원</strong></div>
              <div className="info-item"><span>외인</span><strong className="blue">+12,540 · ₩95M</strong></div>
              <div className="info-item"><span>기관</span><strong className="green">+3,210 · ₩24M</strong></div>
            </div>

            <div className="button-row">
              <button className="primary-btn">매수</button>
              <button className="secondary-btn">매도</button>
              <button className="secondary-btn">정정</button>
            </div>
          </div>

          <div className="card briefing-card">
            <div className="card-head compact">
              <div className="card-title">Movers AI</div>
              <div className="sub-pill mint">News + Flow</div>
            </div>

            <div className="brief-item">
              <div className="brief-top">
                <strong>OCI홀딩스</strong>
                <span className="tag green">+2.44%</span>
              </div>
              <p>뉴스 2건 · 외인/기관 유입 · 거래량 1.9배</p>
              <div className="brief-action">돌파 안착 확인</div>
            </div>

            <div className="brief-item soft">
              <div className="brief-top">
                <strong>빛샘전자</strong>
                <span className="tag red">-8.71%</span>
              </div>
              <p>급락 구간 · 뉴스 단서 약함 · 수급 약화</p>
              <div className="brief-action">손절선 재확인</div>
            </div>
          </div>
        </section>
      </main>

      <aside className="right-rail">
        <div className="profile-card">
          <div className="profile-icon">H</div>
          <div>
            <div className="profile-name">현호</div>
            <div className="profile-sub">Owner · PM · Trader</div>
          </div>
        </div>

        <div className="side-card">
          <div className="side-title">AI Alerts</div>
          <div className="side-list">
            <div className="side-row"><span className="dot green" />우리기술 78점</div>
            <div className="side-row"><span className="dot red" />빛샘전자 92 → 76</div>
            <div className="side-row"><span className="dot blue" />OCI홀딩스 반등 후보</div>
          </div>
        </div>

        <div className="side-card">
          <div className="side-title">News</div>
          <div className="news-list">
            <div className="news-item"><span className="chip">원전</span><span>미국 원전 투자 협의 확대</span></div>
            <div className="news-item"><span className="chip">반도체</span><span>공급망 리포트 발간</span></div>
            <div className="news-item"><span className="chip">태양광</span><span>비중국 프리미엄 기사</span></div>
          </div>
        </div>
      </aside>
    </div>
  )
}
