// Format numbers as ZAR currency
// Used everywhere money amounts are displayed

export function formatCurrency(amount) {
  if (amount === null || amount === undefined) return 'R 0.00'

  return new Intl.NumberFormat('en-ZA', {
    style: 'currency',
    currency: 'ZAR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

// Short format for large numbers — R 124.5K, R 1.2M
export function formatCurrencyShort(amount) {
  if (!amount) return 'R 0'
  if (amount >= 1_000_000) return `R ${(amount / 1_000_000).toFixed(1)}M`
  if (amount >= 1_000)     return `R ${(amount / 1_000).toFixed(1)}K`
  return formatCurrency(amount)
}