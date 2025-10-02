export type SymbolCode = 'EURUSD' | 'USDJPY' | 'GBPUSD' | 'XAUUSD'

export type Side = 'buy' | 'sell'

export interface TickPrice {
  symbol: SymbolCode
  bid: number
  ask: number
  time: number // epoch ms
}

export interface Candle {
  symbol: SymbolCode
  time: number // start epoch ms
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export interface Order {
  id: string
  symbol: SymbolCode
  side: Side
  type: 'market' | 'limit'
  price?: number
  quantity: number // lots
  status: 'pending' | 'filled' | 'cancelled' | 'rejected' | 'open'
  createdAt: number
}

export interface Position {
  id: string
  symbol: SymbolCode
  side: Side
  quantity: number // lots
  avgPrice: number
  unrealizedPnl: number
  updatedAt: number
}

export interface AccountSummary {
  balance: number
  equity: number
  marginUsed: number
  freeMargin: number
}

export const SYMBOLS: SymbolCode[] = ['EURUSD', 'USDJPY', 'GBPUSD', 'XAUUSD']

export function generateId(prefix: string = 'id'): string {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}
