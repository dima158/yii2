import { useTradingStore } from '../store'

export function AccountSummary() {
  const account = useTradingStore((s) => s.account)

  return (
    <div style={{ display: 'flex', gap: 16, fontSize: 14 }}>
      <div>Balance: <strong>{account.balance.toFixed(2)}</strong></div>
      <div>Equity: <strong>{account.equity.toFixed(2)}</strong></div>
      <div>Margin Used: <strong>{account.marginUsed.toFixed(2)}</strong></div>
      <div>Free Margin: <strong>{account.freeMargin.toFixed(2)}</strong></div>
    </div>
  )
}

export default AccountSummary
