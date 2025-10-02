import { useEffect, useMemo, useRef } from 'react'
import { createChart } from 'lightweight-charts'
import type { ISeriesApi, Time, CandlestickData } from 'lightweight-charts'
import type { Candle, SymbolCode } from '../domain'

export interface CandlesChartProps {
  symbol: SymbolCode
  candles: Candle[]
}

export function CandlesChart({ symbol, candles }: CandlesChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)

  const data = useMemo<CandlestickData<Time>[]>(
    () =>
      candles.map((c) => ({
        time: Math.floor(c.time / 1000) as unknown as Time,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      })),
    [candles],
  )

  useEffect(() => {
    if (!containerRef.current) return
    const chart = createChart(containerRef.current, {
      autoSize: true,
      layout: { background: { color: '#0b0d10' }, textColor: '#cbd5e1' },
      grid: { vertLines: { color: '#1f2937' }, horzLines: { color: '#1f2937' } },
      timeScale: { timeVisible: true, secondsVisible: true },
      rightPriceScale: { borderVisible: false },
    })
    const series = (chart as any).addCandlestickSeries({ upColor: '#22c55e', downColor: '#ef4444', borderVisible: false })
    seriesRef.current = series as any
    const resizeObserver = new ResizeObserver(() => chart.timeScale().fitContent())
    resizeObserver.observe(containerRef.current)

    return () => {
      resizeObserver.disconnect()
      chart.remove()
    }
  }, [])

  useEffect(() => {
    if (!seriesRef.current) return
    seriesRef.current.setData(data)
  }, [data])

  return <div ref={containerRef} style={{ width: '100%', height: '400px' }} aria-label={`Chart ${symbol}`} />
}

export default CandlesChart
