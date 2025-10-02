import { useTradingStore } from '../store'

export function OrdersTable() {
  const orders = useTradingStore((s) => s.orders)
  const cancel = useTradingStore((s) => s.cancelOrder)

  return (
    <table style={{ width: '100%', fontSize: 14 }}>
      <thead>
        <tr>
          <th>Time</th>
          <th>ID</th>
          <th>Symbol</th>
          <th>Side</th>
          <th>Type</th>
          <th>Price</th>
          <th>Qty</th>
          <th>Status</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {orders.map((o) => (
          <tr key={o.id}>
            <td>{new Date(o.createdAt).toLocaleTimeString()}</td>
            <td>{o.id}</td>
            <td>{o.symbol}</td>
            <td>{o.side}</td>
            <td>{o.type}</td>
            <td>{o.price?.toFixed(5) ?? ''}</td>
            <td>{o.quantity}</td>
            <td>{o.status}</td>
            <td>
              {o.status === 'open' && (
                <button onClick={() => cancel(o.id)} style={{ padding: '2px 6px' }}>Cancel</button>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default OrdersTable
