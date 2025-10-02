import { useEffect } from 'react'
import './App.css'
import { SYMBOLS, type SymbolCode } from './domain'
import { useTradingStore } from './store'
import { startMockFeed } from './feed'
import CandlesChart from './components/CandlesChart'
import OrderTicket from './components/OrderTicket'
import PositionsTable from './components/PositionsTable'
import OrdersTable from './components/OrdersTable'
import AccountSummary from './components/AccountSummary'

function App() {
  const selectedSymbol = useTradingStore((s) => s.selectedSymbol)
  const setSelectedSymbol = useTradingStore((s) => s.setSelectedSymbol)
  const candles = useTradingStore((s) => s.candles[selectedSymbol])

  useEffect(() => {
    const stop = startMockFeed()
    return () => stop()
  }, [])

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0 }}>FX Trading</h1>
        <div>
          <label style={{ marginRight: 8 }}>Symbol</label>
          <select value={selectedSymbol} onChange={(e) => setSelectedSymbol(e.target.value as SymbolCode)}>
            {SYMBOLS.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </header>

      <AccountSummary />

      <section style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        <div>
          <CandlesChart symbol={selectedSymbol} candles={candles} />
        </div>
        <div>
          <OrderTicket symbol={selectedSymbol} />
        </div>
      </section>

      <section style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <div>
          <h3>Positions</h3>
          <PositionsTable />
        </div>
        <div>
          <h3>Orders</h3>
          <OrdersTable />
        </div>
      </section>
    </div>
  )
}

export default App
