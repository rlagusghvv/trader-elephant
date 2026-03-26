# 투자코끼리 아키텍처

## 1. 전체 구조

### Desktop App
- Electron shell
- React + TypeScript UI

### Local Engine
- Node.js + TypeScript
- REST/WebSocket API 제공
- 데이터 수집/캐시/알림/AI 해석 담당

### Storage
- SQLite
- 캐시/설정/알림/뉴스/점수 히스토리 저장

## 2. 레이어

### 2.1 Data Adapters
- KIS adapter
- OpenDart adapter
- News/RSS adapter
- Theme/market auxiliary adapter
- AI provider adapter

### 2.2 Core Engines
- market-engine
- account-engine
- order-engine
- signal-engine
- discovery-engine
- movers-engine
- alert-engine
- news-engine
- ai-explainer

### 2.3 UI Modules
- Dashboard
- Watchlist
- Symbol Detail
- Order Panel
- AI Briefing Panel
- Alert Center
- Settings

## 3. 데이터 흐름
1. adapters가 원천 데이터 수집
2. engine이 정규화/점수화/판정
3. SQLite에 저장
4. UI는 local API/WebSocket으로 수신
5. 중요한 이벤트는 텔레그램/맥 알림으로 전송

## 4. 기술 스택 제안
- Electron
- React
- TypeScript
- Node.js
- SQLite
- WebSocket/SSE
- Lightweight Charts or ECharts

## 5. 보안
- KIS 키는 local engine에서만 사용
- 프론트에는 비밀키 전달 금지
- 로그/DB 저장 시 민감정보 마스킹
