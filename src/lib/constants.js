export const DEFAULT_CATEGORIES = [
  { id: 'Vegetables', emoji: '🥬' },
  { id: 'Fruit', emoji: '🍎' },
  { id: 'Dairy', emoji: '🥛' },
  { id: 'Meat', emoji: '🥩' },
  { id: 'Legumes', emoji: '🫘' },
  { id: 'Grains', emoji: '🌾' },
  { id: 'Bread', emoji: '🍞' },
  { id: 'Frozen', emoji: '🧊' },
  { id: 'Drinks', emoji: '🧃' },
  { id: 'Snacks & Sweets', emoji: '🍫' },
  { id: 'Sauces & Condiments', emoji: '🫙' },
  { id: 'Spices & Herbs', emoji: '🌿' },
  { id: 'Household', emoji: '🧻' },
  { id: 'Personal Care', emoji: '🧼' },
  { id: 'Other', emoji: '📦' },
]

export const EMOJI_CHOICES = [
  '📦', '🥬', '🍎', '🥛', '🥩', '🌾', '🍞', '🧊', '🧃', '🫘', '🍫', '🫙', '🌿',
  '🧻', '🧼', '💊', '🐶', '🐱', '👶', '🧴', '🔧', '🌸', '⚽', '📚',
]

export const STATUSES = [
  { id: 'in_stock', label: 'In stock', emoji: '✅', pill: 'bg-emerald-100 text-emerald-700' },
  { id: 'low', label: 'Low', emoji: '🟡', pill: 'bg-amber-100 text-amber-700' },
  { id: 'out', label: 'Out', emoji: '🔴', pill: 'bg-red-100 text-red-700' },
  { id: 'to_buy', label: 'To buy', emoji: '🛒', pill: 'bg-sky-100 text-sky-700' },
  { id: 'on_hold', label: 'On hold', emoji: '⏸️', pill: 'bg-purple-100 text-purple-700' },
]

export const STATUS_CYCLE = ['in_stock', 'low', 'out', 'to_buy', 'on_hold']

export const STATUS_ORDER = { to_buy: 0, out: 1, low: 2, in_stock: 3, on_hold: 4 }

export const UNITS = ['pc', 'kg', 'g', 'L', 'ml', 'pack', 'box', 'bottle']

export const SORT_OPTIONS = [
  { id: 'category', label: 'Category' },
  { id: 'urgency', label: 'Urgency' },
  { id: 'name', label: 'A–Z' },
  { id: 'recent', label: 'Recently added' },
]

export const CATEGORY_COLORS = [
  'bg-emerald-100',
  'bg-sky-100',
  'bg-amber-100',
  'bg-rose-100',
  'bg-violet-100',
  'bg-teal-100',
  'bg-orange-100',
  'bg-lime-100',
  'bg-fuchsia-100',
  'bg-cyan-100',
  'bg-indigo-100',
  'bg-pink-100',
]
