import { useState } from 'react'
import type { Side, SymbolCode } from '../domain'
import { useTradingStore } from '../store'

interface OrderTicketProps {
  symbol: SymbolCode
}

export function OrderTicket({ symbol }: OrderTicketProps) {
  const [side, setSide] = useState<Side>('buy')
  const [type, setType] = useState<'market' | 'limit'>('market')
  const [quantity, setQuantity] = useState(1)
  const [price, setPrice] = useState<number | ''>('')

  const placeOrder = useTradingStore((s) => s.placeOrder)
  const tick = useTradingStore((s) => s.ticks[symbol])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    placeOrder({ symbol, side, type, quantity, price: type === 'limit' ? Number(price) : undefined })
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" onClick={() => setSide('buy')} style={{ padding: 8, background: side === 'buy' ? '#22c55e' : '#1f2937', color: 'white' }}>Buy</button>
        <button type="button" onClick={() => setSide('sell')} style={{ padding: 8, background: side === 'sell' ? '#ef4444' : '#1f2937', color: 'white' }}>Sell</button>
      </div>

      <div style={{ display: 'flex', gap: 8 }}>
        <label><input type="radio" name="type" value="market" checked={type==='market'} onChange={() => setType('market')} /> Market</label>
        <label><input type="radio" name="type" value="limit" checked={type==='limit'} onChange={() => setType('limit')} /> Limit</label>
      </div>

      {type === 'limit' && (
        <input
          aria-label="Limit price"
          type="number"
          step="0.00001"
          value={price}
          onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))}
          placeholder="Price"
        />
      )}

      <input
        aria-label="Quantity lots"
        type="number"
        min={0.01}
        step={0.01}
        value={quantity}
        onChange={(e) => setQuantity(Number(e.target.value))}
        placeholder="Lots"
      />

      <button type="submit" style={{ padding: 8, background: '#2563eb', color: 'white' }}>Place {side} {type} order</button>

      <div style={{ fontSize: 12, color: '#94a3b8' }}>
        {tick ? (
          <>Bid {tick.bid.toFixed(5)} | Ask {tick.ask.toFixed(5)} | {new Date(tick.time).toLocaleTimeString()} </>
        ) : (
          'Waiting for prices...'
        )}
      </div>
    </form>
  )
}

export default OrderTicket
