import './App.css'

type CardProps = {
  title: string
  value: string
  tone?: 'up' | 'down' | 'neutral'
  sub?: string
}

function MetricCard({ title, value, tone = 'neutral', sub }: CardProps) {
  return (
    <div className="metric-card">
      <div className="metric-title">{title}</div>
      <div className={`metric-value ${tone}`}>{value}</div>
      {sub ? <div className="metric-sub">{sub}</div> : null}
    </div>
  )
}

function App() {
  return (
    <div className="shell">
      <aside className="sidebar left">
        <div className="brand">투자코끼리</div>
        <div className="panel">
          <div className="panel-title">워치리스트</div>
          <ul className="list compact">
            <li>빛샘전자 <span className="down">-8.71%</span></li>
            <li>우리기술 <span className="up">+4.10%</span></li>
            <li>대한해운 <span className="up">+1.32%</span></li>
            <li>OCI홀딩스 <span className="up">+2.44%</span></li>
          </ul>
        </div>
        <div className="panel">
          <div className="panel-title">신규 발굴</div>
          <ul className="list compact">
            <li>외인·기관 동시순매수</li>
            <li>거래량 1.6배 이상</li>
            <li>거래대금 100억 이상</li>
            <li>과열 추격 억제</li>
          </ul>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>현호 전용 AI HTS</h1>
            <p>KIS 기반 + 뉴스/공시/AI 해석 결합</p>
          </div>
          <div className="mode-badge">장중 모드</div>
        </header>

        <section className="metrics-grid">
          <MetricCard title="시장 신호" value="공격" tone="up" sub="외인/기관/프로그램 동행" />
          <MetricCard title="신규 A급 후보" value="3개" tone="up" sub="현호 추천 프리셋 적용" />
          <MetricCard title="급등/급락 AI" value="11개 감시" sub="뉴스/공시 단서 결합" />
          <MetricCard title="알림 상태" value="정상" sub="텔레그램 푸시 연결" />
        </section>

        <section className="workspace-grid">
          <div className="panel chart-panel">
            <div className="panel-head">
              <div>
                <div className="panel-title">종목 상세</div>
                <div className="panel-sub">빛샘전자 (072950) · 단타/스윙 전환 가능</div>
              </div>
              <div className="score-box">스윙점수 76</div>
            </div>
            <div className="fake-chart">
              <div className="chart-line" />
            </div>
            <div className="chart-meta">
              <span>박스상단 8,420</span>
              <span>20일선 8,110</span>
              <span>60일선 7,780</span>
              <span>VWAP 예정</span>
            </div>
          </div>

          <div className="panel order-panel">
            <div className="panel-title">주문 / 포지션</div>
            <div className="order-grid">
              <MetricCard title="보유수량" value="39주" sub="평단 8,325" />
              <MetricCard title="현재가" value="7,600" tone="down" sub="-8.71%" />
              <MetricCard title="외인 순매수" value="+12,540" tone="up" sub="추정 9.5천만원" />
              <MetricCard title="기관 순매수" value="+3,210" tone="up" sub="추정 2.4천만원" />
            </div>
            <div className="action-row">
              <button className="primary">매수</button>
              <button>매도</button>
              <button>정정</button>
              <button>취소</button>
            </div>
          </div>

          <div className="panel ai-panel">
            <div className="panel-title">급등/급락 AI 브리핑</div>
            <div className="ai-card">
              <div className="ai-head">OCI홀딩스 +2.44%</div>
              <div className="ai-body">
                뉴스/공시 단서 2건 · 외인/기관 동시 유입 · 거래량 1.9배 · 섹터 강도 양호
              </div>
              <div className="ai-action">행동가이드: 돌파 안착 확인 후 접근</div>
            </div>
            <div className="ai-card">
              <div className="ai-head">빛샘전자 -8.71%</div>
              <div className="ai-body">
                급락인데 눌림목 점수 유지 · 뉴스 단서 약함 · 수급 약화 구간
              </div>
              <div className="ai-action">행동가이드: 손절선 재확인 / 섣부른 저가매수 금지</div>
            </div>
          </div>
        </section>
      </main>

      <aside className="sidebar right">
        <div className="panel">
          <div className="panel-title">AI 알림 센터</div>
          <ul className="list">
            <li>🔥 신규 A급 후보: 우리기술 78점</li>
            <li>⚠️ 점수 급락: 빛샘전자 92 → 76</li>
            <li>👀 급락 반등 후보: OCI홀딩스</li>
          </ul>
        </div>
        <div className="panel">
          <div className="panel-title">뉴스 / 공시</div>
          <ul className="list compact">
            <li>미국 원전 투자 협의 확대</li>
            <li>반도체 공급망 리포트 발간</li>
            <li>태양광 비중국 프리미엄 기사</li>
          </ul>
        </div>
      </aside>
    </div>
  )
}

export default App
