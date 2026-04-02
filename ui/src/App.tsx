import { useEffect, useState } from 'react'
import { fetchDashboard } from './api'
import { createOrderPreview, fetchOrderPreview, previewCancelOrder, previewModifyOrder, submitCancelOrder, submitModifyOrder, submitOrder } from './orderApi'
import ChartPanel from './ChartPanel'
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
  const [selectedSymbol, setSelectedSymbol] = useState('')
  const [orderPreview, setOrderPreview] = useState<any>(null)
  const [orderResult, setOrderResult] = useState<any>(null)
  const [orderForm, setOrderForm] = useState<any>({ side: 'BUY', quantity: 1, price: 0, orderNo: '' })

  useEffect(() => {
    fetchDashboard(selectedSymbol || undefined).then((res) => {
      if (res.ok) {
        setDashboard(res.data)
        const nextSymbol = selectedSymbol || res.data?.selectedSymbol || res.data?.holdings?.[0]?.code || ''
        if (nextSymbol !== selectedSymbol) setSelectedSymbol(nextSymbol)
      }
    }).catch(() => {})
  }, [selectedSymbol])

  useEffect(() => {
    fetchOrderPreview(selectedSymbol || undefined).then((res) => {
      if (res.ok) {
        setOrderPreview(res.data)
        setOrderForm((prev:any) => ({ ...prev, price: res.data?.currentPrice || prev.price || 0 }))
      }
    }).catch(() => {})
  }, [selectedSymbol])

  const summary = dashboard?.summary
  const holdings = dashboard?.holdings || []
  const firstHolding = holdings.find((h:any) => h.code === selectedSymbol) || holdings[0]
  const signalLabel = dashboard?.signalLabel || '강함'
  const market = dashboard?.market
  const investor = dashboard?.investor
  const aiSummary = dashboard?.aiSummary
  const news = dashboard?.news || []
  const disclosures = dashboard?.disclosures || []
  const watchlist = dashboard?.watchlist || []
  const discovery = dashboard?.discovery || []

  const handlePreview = async () => {
    if (!orderPreview?.symbol || Number(orderForm.price) <= 0 || Number(orderForm.quantity) <= 0) {
      setOrderResult({ status: 'error', message: '수량/가격을 확인해줘' })
      return
    }
    const res = await createOrderPreview({ side: orderForm.side, symbol: orderPreview.symbol, quantity: Number(orderForm.quantity), price: Number(orderForm.price) })
    setOrderResult(res)
  }

  const handleSubmit = async () => {
    if (!orderPreview?.symbol || Number(orderForm.price) <= 0 || Number(orderForm.quantity) <= 0) {
      setOrderResult({ status: 'error', message: '수량/가격을 확인해줘' })
      return
    }
    const res = await submitOrder({ side: orderForm.side, symbol: orderPreview.symbol, quantity: Number(orderForm.quantity), price: Number(orderForm.price) })
    setOrderResult(res)
  }

  const handleModifyPreview = async () => {
    const res = await previewModifyOrder({ orderNo: String(orderForm.orderNo || ''), quantity: Number(orderForm.quantity), price: Number(orderForm.price) })
    setOrderResult(res)
  }

  const handleCancelPreview = async () => {
    const res = await previewCancelOrder({ orderNo: String(orderForm.orderNo || '') })
    setOrderResult(res)
  }

  const handleModifySubmit = async () => {
    const res = await submitModifyOrder({ orderNo: String(orderForm.orderNo || ''), symbol: selectedSymbol || orderPreview?.symbol || '', quantity: Number(orderForm.quantity), price: Number(orderForm.price) })
    setOrderResult(res)
  }

  const handleCancelSubmit = async () => {
    const res = await submitCancelOrder({ orderNo: String(orderForm.orderNo || ''), symbol: selectedSymbol || orderPreview?.symbol || '' })
    setOrderResult(res)
  }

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
          <InfoCard title="외인 순매수" value={investor ? (investor.realtimeForeignQty ?? investor.foreignQty).toLocaleString() : '-'} note={investor ? `전일 ${investor.prevForeignQty?.toLocaleString?.() ?? 0}` : '연동 대기'} tone="blue" />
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
              <ChartPanel data={dashboard?.chart} />
              <div className="chart-bottom-row">
                <span>{market ? `코스피 ${market.kospi.changePct >= 0 ? '+' : ''}${market.kospi.changePct.toFixed(2)}%` : '코스피'}</span>
                <span>{market ? `코스닥 ${market.kosdaq.changePct >= 0 ? '+' : ''}${market.kosdaq.changePct.toFixed(2)}%` : '코스닥'}</span>
                <span>{market?.usdkrw ? `환율 ${market.usdkrw.changePct >= 0 ? '+' : ''}${market.usdkrw.changePct.toFixed(2)}%` : '환율 준비중'}</span>
                <span>{investor ? `기관 ${investor.orgQty.toLocaleString()} / P ${(investor.programQty ?? 0).toLocaleString()}` : '수급 준비중'}</span>
              </div>
            </div>
          </div>

          <div className="card position-card">
            <div className="card-head compact">
              <div className="card-title">보유 종목</div>
              <div className="sub-pill">실시간</div>
            </div>

            <div className="info-item" style={{marginBottom:'12px'}}>
              <span>종목 선택</span>
              <select value={selectedSymbol} onChange={(e) => setSelectedSymbol(e.target.value)}>
                {holdings.map((h:any) => <option key={h.code} value={h.code}>{h.name} ({h.code})</option>)}
              </select>
            </div>

            <div className="info-grid">
              <div className="info-item"><span>수량</span><strong>{firstHolding ? `${firstHolding.quantity}주` : '-'}</strong></div>
              <div className="info-item"><span>평단</span><strong>{firstHolding ? firstHolding.avgPrice.toLocaleString() : '-'}</strong></div>
              <div className="info-item"><span>현재가</span><strong className="red">{firstHolding ? firstHolding.currentPrice.toLocaleString() : '-'}</strong></div>
              <div className="info-item"><span>손익</span><strong className="red">{firstHolding ? `${firstHolding.pnl.toLocaleString()}원` : '-'}</strong></div>
              <div className="info-item"><span>외인</span><strong className="blue">{investor ? `${investor.foreignQty.toLocaleString()} · 전일 ${investor.prevForeignQty?.toLocaleString?.() ?? 0}` : '-'}</strong></div>
              <div className="info-item"><span>기관/프로그램</span><strong className="green">{investor ? `${investor.orgQty.toLocaleString()} · P ${(investor.programQty ?? 0).toLocaleString()}` : '-'}</strong></div>
            </div>

            <div className="info-grid" style={{marginTop:'14px'}}>
              <div className="info-item">
                <span>구분</span>
                <select value={orderForm.side} onChange={(e) => setOrderForm((prev:any) => ({ ...prev, side: e.target.value }))}>
                  <option value="BUY">매수</option>
                  <option value="SELL">매도</option>
                </select>
              </div>
              <div className="info-item">
                <span>수량</span>
                <input value={orderForm.quantity} type="number" min="1" onChange={(e) => setOrderForm((prev:any) => ({ ...prev, quantity: e.target.value }))} />
              </div>
              <div className="info-item" style={{gridColumn:'1 / span 2'}}>
                <span>가격</span>
                <input value={orderForm.price} type="number" min="1" onChange={(e) => setOrderForm((prev:any) => ({ ...prev, price: e.target.value }))} />
              </div>
              <div className="info-item" style={{gridColumn:'1 / span 2'}}>
                <span>주문번호(정정/취소용)</span>
                <input value={orderForm.orderNo} type="text" onChange={(e) => setOrderForm((prev:any) => ({ ...prev, orderNo: e.target.value }))} />
              </div>
            </div>
            <div className="button-row">
              <button className="primary-btn" onClick={handlePreview}>미리보기</button>
              <button className="secondary-btn" onClick={handleSubmit}>주문 보내기</button>
              <button className="secondary-btn" onClick={() => setOrderResult(null)}>지우기</button>
            </div>
            <div className="button-row">
              <button className="secondary-btn" onClick={handleModifyPreview}>정정 미리보기</button>
              <button className="secondary-btn" onClick={handleCancelPreview}>취소 미리보기</button>
              <button className="secondary-btn" onClick={handleModifySubmit}>정정 보내기</button>
            </div>
            <div className="button-row">
              <button className="secondary-btn" onClick={handleCancelSubmit}>취소 보내기</button>
              <button className="secondary-btn" onClick={() => setOrderResult(null)}>응답 지우기</button>
              <button className="secondary-btn">대기</button>
            </div>
            <div className="brief-action" style={{marginTop:'12px'}}>
              {orderPreview?.available ? `${orderPreview.name} · 현재가 ${orderPreview.currentPrice?.toLocaleString()} · ${orderPreview.status || '주문 연결 준비'}` : (orderPreview?.reason || '주문 준비중')}
            </div>
            {orderResult ? <div className="brief-action" style={{marginTop:'8px', color: orderResult?.status === 'error' ? '#ef476f' : '#4f7bff'}}>응답: {orderResult?.message || orderResult?.error || orderResult?.summary || JSON.stringify(orderResult).slice(0,160)}</div> : null}
          </div>

          <div className="card briefing-card">
            <div className="card-head compact">
              <div className="card-title">AI 요약</div>
              <div className="sub-pill mint">뉴스+수급</div>
            </div>

            <div className="brief-item">
              <div className="brief-top">
                <strong>{aiSummary?.title || 'AI 요약 준비중'}</strong>
                <span className="tag green">+2.44%</span>
              </div>
              <p>{aiSummary?.body || '실데이터 요약 준비중'}</p>
              <div className="brief-action">{aiSummary?.action || '조건 확인 중'}</div>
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
          <div className="side-title">관심 종목</div>
          <div className="news-list">{watchlist.length ? watchlist.slice(0,4).map((item:any, idx:number) => <div key={idx} className="news-item"><span className="chip">관심</span><span>{item.name}</span></div>) : <div className="news-item"><span className="chip">관심</span><span>관심 종목 없음</span></div>}</div>
        </div>

        <div className="side-card">
          <div className="side-title">신규 발굴</div>
          <div className="news-list">{discovery.length ? discovery.slice(0,4).map((item:any, idx:number) => <div key={idx} className="news-item"><span className="chip">{item.score}점</span><span>{item.name} {item.pct >= 0 ? '+' : ''}{item.pct.toFixed(2)}%</span></div>) : <div className="news-item"><span className="chip">발굴</span><span>후보 계산중</span></div>}</div>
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
          <div className="news-list">{news.length ? news.slice(0,3).map((item:any, idx:number) => <div key={idx} className="news-item"><span className="chip">뉴스</span><span>{item.title}</span></div>) : <div className="news-item"><span className="chip">뉴스</span><span>관련 기사 불러오는 중</span></div>}</div>
        </div>

        <div className="side-card">
          <div className="side-title">공시</div>
          <div className="news-list">{disclosures.length ? disclosures.slice(0,2).map((item:any, idx:number) => <div key={idx} className="news-item"><span className="chip">공시</span><span>{item.title}</span></div>) : <div className="news-item"><span className="chip">공시</span><span>공시 데이터 준비중</span></div>}</div>
        </div>
      </aside>
    </div>
  )
}
