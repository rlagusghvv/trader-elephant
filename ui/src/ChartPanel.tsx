import { useEffect, useRef } from 'react'
import { AreaSeries, ColorType, createChart } from 'lightweight-charts'

type Point = {
  date: string
  close: number
}

export default function ChartPanel({ data }: { data?: Point[] }) {
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!ref.current) return
    ref.current.innerHTML = ''

    const chart = createChart(ref.current, {
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#7b8ba5',
      },
      grid: {
        vertLines: { color: 'rgba(79,123,255,0.08)' },
        horzLines: { color: 'rgba(79,123,255,0.08)' },
      },
      width: ref.current.clientWidth,
      height: 390,
      rightPriceScale: { borderVisible: false },
      timeScale: { borderVisible: false },
      crosshair: { vertLine: { visible: false }, horzLine: { visible: false } },
    })

    const areaSeries = chart.addSeries(AreaSeries, {
      lineColor: '#4f7bff',
      topColor: 'rgba(79,123,255,0.24)',
      bottomColor: 'rgba(79,123,255,0.02)',
      lineWidth: 3,
    })

    const points = (data || []).map((x) => ({
      time: `${x.date.slice(0, 4)}-${x.date.slice(4, 6)}-${x.date.slice(6, 8)}`,
      value: x.close,
    }))

    areaSeries.setData(points as any)
    chart.timeScale().fitContent()

    const resize = () => {
      if (ref.current) chart.applyOptions({ width: ref.current.clientWidth })
    }
    window.addEventListener('resize', resize)
    return () => {
      window.removeEventListener('resize', resize)
      chart.remove()
    }
  }, [data])

  return <div ref={ref} className="real-chart" />
}
