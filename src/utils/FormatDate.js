// Format dates for transaction history display

export function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('en-ZA', {
    day:   'numeric',
    month: 'short',
    year:  'numeric',
  }).format(date)
}

export function formatDateTime(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('en-ZA', {
    day:    'numeric',
    month:  'short',
    year:   'numeric',
    hour:   '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function formatTime(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('en-ZA', {
    hour:   '2-digit',
    minute: '2-digit',
  }).format(date)
}

// "Today", "Yesterday", or "Oct 24, 2023"
export function formatRelativeDate(dateString) {
  if (!dateString) return ''
  const date  = new Date(dateString)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)

  if (date.toDateString() === today.toDateString())     return 'Today'
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return formatDate(dateString)
}