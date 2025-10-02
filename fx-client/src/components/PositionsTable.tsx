import { useTradingStore } from '../store'

export function PositionsTable() {
  const positions = useTradingStore((s) => s.positions)

  return (
    <table style={{ width: '100%', fontSize: 14 }}>
      <thead>
        <tr>
          <th>Symbol</th>
          <th>Side</th>
          <th>Qty (lots)</th>
          <th>Avg Price</th>
          <th>Unrealized PnL</th>
          <th>Updated</th>
        </tr>
      </thead>
      <tbody>
        {positions.map((p) => (
          <tr key={p.id}>
            <td>{p.symbol}</td>
            <td>{p.side}</td>
            <td>{p.quantity}</td>
            <td>{p.avgPrice.toFixed(5)}</td>
            <td style={{ color: p.unrealizedPnl >= 0 ? '#22c55e' : '#ef4444' }}>{p.unrealizedPnl.toFixed(2)}</td>
            <td>{new Date(p.updatedAt).toLocaleTimeString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default PositionsTable
