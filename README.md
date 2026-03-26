# 투자코끼리

현호 전용 AI HTS/트레이딩 워크스테이션.

## 목표
- KIS 기반으로 계좌/시세/주문/포지션 관리
- 외부 뉴스/공시/테마/AI를 결합해 HTS보다 더 강한 의사결정 도구 제공
- 맥에서 안정적으로 구동되는 데스크톱 앱 + 로컬 엔진 구조

## 문서
- `docs/PRD.md` — 제품 요구사항
- `docs/ARCHITECTURE.md` — 시스템 구조
- `docs/ROADMAP.md` — 개발 단계/우선순위
- `docs/SCREENS.md` — 화면 구조 초안

## 기본 방향
- Desktop-first (Electron + React + TypeScript)
- Local API/engine (Node + TypeScript)
- SQLite 저장소
- KIS + 외부 데이터 + AI 해석 레이어
