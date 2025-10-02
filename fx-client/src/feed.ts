import type { Candle, SymbolCode, TickPrice } from './domain'
import { SYMBOLS } from './domain'
import { useTradingStore } from './store'

// Simple pseudo-random walk feed with spread per symbol
const symbolParams: Record<SymbolCode, { mid: number; spread: number; volatilityBps: number; decimals: number }> = {
  EURUSD: { mid: 1.085, spread: 0.00012, volatilityBps: 4, decimals: 5 },
  USDJPY: { mid: 150.2, spread: 0.012, volatilityBps: 5, decimals: 3 },
  GBPUSD: { mid: 1.27, spread: 0.00015, volatilityBps: 5, decimals: 5 },
  XAUUSD: { mid: 2350, spread: 0.5, volatilityBps: 6, decimals: 2 },
}

function roundToDecimals(value: number, decimals: number): number {
  const factor = Math.pow(10, decimals)
  return Math.round(value * factor) / factor
}

function randomWalk(prev: number, volatilityBps: number): number {
  const rnd = (Math.random() - 0.5) * 2 // -1..1
  const move = (prev * volatilityBps) / 10000 * rnd
  return prev + move
}

export function startMockFeed() {

  // initialize mids
  const mids: Record<SymbolCode, number> = Object.fromEntries(
    SYMBOLS.map((s) => [s, symbolParams[s].mid]),
  ) as Record<SymbolCode, number>

  const candleState: Record<SymbolCode, Candle | undefined> = {
    EURUSD: undefined,
    USDJPY: undefined,
    GBPUSD: undefined,
    XAUUSD: undefined,
  }

  const tick = () => {
    SYMBOLS.forEach((symbol) => {
      const { spread, volatilityBps, decimals } = symbolParams[symbol]
      const nextMid = roundToDecimals(randomWalk(mids[symbol], volatilityBps), decimals)
      mids[symbol] = nextMid
      const bid = roundToDecimals(nextMid - spread / 2, decimals)
      const ask = roundToDecimals(nextMid + spread / 2, decimals)
      const now = Date.now()
      const tick: TickPrice = { symbol, bid, ask, time: now }
      useTradingStore.getState().upsertTick(tick)

      // update candles (1s timeframe)
      const bucket = Math.floor(now / 1000) * 1000
      let candle = candleState[symbol]
      if (!candle || candle.time !== bucket) {
        if (candle) {
          useTradingStore.getState().addCandle(symbol, candle)
        }
        candle = {
          symbol,
          time: bucket,
          open: nextMid,
          high: nextMid,
          low: nextMid,
          close: nextMid,
          volume: 1,
        }
        candleState[symbol] = candle
      } else {
        candle.high = Math.max(candle.high, nextMid)
        candle.low = Math.min(candle.low, nextMid)
        candle.close = nextMid
        candle.volume += 1
      }

      // update PnL for positions in this symbol using mid price
      useTradingStore.getState().updatePnl(symbol, nextMid)
    })
  }

  const intervalId = setInterval(tick, 300)
  return () => clearInterval(intervalId)
}
