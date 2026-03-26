import type { DashboardPayload } from './types'
import { getMockDashboard } from './kis-mock'

export async function getDashboardData(): Promise<DashboardPayload> {
  const useMock = String(process.env.KIS_MOCK || 'true') !== 'false'

  // 1단계: 실제 KIS 연동 전까지 mock 우선
  // 다음 단계에서 여기부터
  // - access token 발급
  // - 잔고 조회
  // - 보유종목 변환
  // - 실시간 시세 결합
  // 으로 확장
  if (useMock) return getMockDashboard()

  // TODO: real KIS integration
  return getMockDashboard()
}
