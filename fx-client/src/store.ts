import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AccountSummary, Candle, Order, Position, Side, SymbolCode, TickPrice } from './domain'
import { generateId } from './domain'

export interface TradingState {
  selectedSymbol: SymbolCode
  ticks: Record<SymbolCode, TickPrice | undefined>
  candles: Record<SymbolCode, Candle[]>
  orders: Order[]
  positions: Position[]
  account: AccountSummary

  setSelectedSymbol: (symbol: SymbolCode) => void
  upsertTick: (tick: TickPrice) => void
  addCandle: (symbol: SymbolCode, candle: Candle) => void
  placeOrder: (params: { symbol: SymbolCode; side: Side; type: 'market' | 'limit'; price?: number; quantity: number }) => void
  cancelOrder: (orderId: string) => void
  updatePnl: (symbol: SymbolCode, price: number) => void
}

const initialAccount: AccountSummary = {
  balance: 10000,
  equity: 10000,
  marginUsed: 0,
  freeMargin: 10000,
}

export const useTradingStore = create<TradingState>()(
  persist(
    (set, get) => ({
      selectedSymbol: 'EURUSD',
      ticks: { EURUSD: undefined, USDJPY: undefined, GBPUSD: undefined, XAUUSD: undefined },
      candles: { EURUSD: [], USDJPY: [], GBPUSD: [], XAUUSD: [] },
      orders: [],
      positions: [],
      account: initialAccount,

      setSelectedSymbol: (symbol) => set({ selectedSymbol: symbol }),

      upsertTick: (tick) =>
        set((state) => ({
          ticks: { ...state.ticks, [tick.symbol]: tick },
        })),

      addCandle: (symbol, candle) =>
        set((state) => ({
          candles: { ...state.candles, [symbol]: [...state.candles[symbol], candle] },
        })),

      placeOrder: ({ symbol, side, type, price, quantity }) => {
        const id = generateId('ord')
        const createdAt = Date.now()
        const order: Order = {
          id,
          symbol,
          side,
          type,
          price,
          quantity,
          status: 'open',
          createdAt,
        }
        set((state) => ({ orders: [order, ...state.orders] }))

        if (type === 'market') {
          const tick = get().ticks[symbol]
          if (!tick) return
          const fillPrice = side === 'buy' ? tick.ask : tick.bid
          // instant fill
          set((state) => ({
            orders: state.orders.map((o) => (o.id === id ? { ...o, status: 'filled', price: fillPrice } : o)),
          }))

          // open/update position
          const existing = get().positions.find((p) => p.symbol === symbol && p.side === side)
          if (!existing) {
            const newPos: Position = {
              id: generateId('pos'),
              symbol,
              side,
              quantity,
              avgPrice: fillPrice,
              unrealizedPnl: 0,
              updatedAt: Date.now(),
            }
            set((state) => ({ positions: [newPos, ...state.positions] }))
          } else {
            const newQty = existing.quantity + quantity
            const newAvg = (existing.avgPrice * existing.quantity + fillPrice * quantity) / newQty
            set((state) => ({
              positions: state.positions.map((p) =>
                p.id === existing.id ? { ...p, quantity: newQty, avgPrice: newAvg, updatedAt: Date.now() } : p,
              ),
            }))
          }
        }
      },

      cancelOrder: (orderId) =>
        set((state) => ({ orders: state.orders.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o)) })),

      updatePnl: (symbol, price) => {
        set((state) => ({
          positions: state.positions.map((p) => {
            if (p.symbol !== symbol) return p
            const sign = p.side === 'buy' ? 1 : -1
            const pnlPerUnit = (price - p.avgPrice) * sign
            return { ...p, unrealizedPnl: pnlPerUnit * p.quantity * 100000, updatedAt: Date.now() }
          }),
          account: (() => {
            const equity = initialAccount.balance + get().positions.reduce((acc, p) => acc + p.unrealizedPnl, 0)
            return {
              ...get().account,
              equity,
              freeMargin: equity - get().account.marginUsed,
            }
          })(),
        }))
      },
    }),
    { name: 'trading-store' },
  ),
)
