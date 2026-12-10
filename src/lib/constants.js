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
  { id: 'in_stock', label: 'In stock', emoji: '✅', pill: 'bg-emerald-500/15 text-emerald-300' },
  { id: 'low', label: 'Low', emoji: '🟡', pill: 'bg-amber-500/15 text-amber-300' },
  { id: 'out', label: 'Out', emoji: '🔴', pill: 'bg-red-500/15 text-red-300' },
  { id: 'to_buy', label: 'To buy', emoji: '🛒', pill: 'bg-sky-500/15 text-sky-300' },
  { id: 'on_hold', label: 'On hold', emoji: '⏸️', pill: 'bg-purple-500/15 text-purple-300' },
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
  'bg-emerald-500/15',
  'bg-sky-500/15',
  'bg-amber-500/15',
  'bg-rose-500/15',
  'bg-violet-500/15',
  'bg-teal-500/15',
  'bg-orange-500/15',
  'bg-lime-500/15',
  'bg-fuchsia-500/15',
  'bg-cyan-500/15',
  'bg-indigo-500/15',
  'bg-pink-500/15',
]
