export const CATEGORIES = [
  { id: 'Produce', emoji: '🥬' },
  { id: 'Dairy', emoji: '🥛' },
  { id: 'Meat', emoji: '🥩' },
  { id: 'Bakery', emoji: '🍞' },
  { id: 'Pantry', emoji: '🥫' },
  { id: 'Frozen', emoji: '🧊' },
  { id: 'Drinks', emoji: '🧃' },
  { id: 'Household', emoji: '🧻' },
  { id: 'Other', emoji: '📦' },
]

export const STATUSES = [
  { id: 'in_stock', label: 'In stock', emoji: '✅', pill: 'bg-emerald-100 text-emerald-700' },
  { id: 'low', label: 'Low', emoji: '🟡', pill: 'bg-amber-100 text-amber-700' },
  { id: 'out', label: 'Out', emoji: '🔴', pill: 'bg-red-100 text-red-700' },
  { id: 'to_buy', label: 'To buy', emoji: '🛒', pill: 'bg-sky-100 text-sky-700' },
]

export const STATUS_CYCLE = ['in_stock', 'low', 'out', 'to_buy']

export const STATUS_ORDER = { to_buy: 0, out: 1, low: 2, in_stock: 3 }

export const UNITS = ['pc', 'kg', 'g', 'L', 'ml', 'pack', 'box', 'bottle']
