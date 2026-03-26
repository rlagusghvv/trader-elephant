# 투자코끼리 KIS 연동 1단계

## 목표
- 프론트가 직접 KIS를 두드리지 않음
- 로컬 엔진 서버가 KIS와 통신
- 프론트는 `/api/dashboard` 형태의 정규화된 데이터만 사용

## 1단계 구성
- `src/engine-server.mjs` : 로컬 엔진 서버
- `src/kis-client.ts` : KIS 어댑터 진입점
- `src/kis-mock.ts` : mock 데이터
- `src/types.ts` : 공용 타입

## 다음 단계
1. KIS access token 발급
2. 잔고 조회
3. 보유 종목 정규화
4. 현재가 결합
5. 프론트 카드 연결
