import { supabase, isCloud } from './supabase'

const STORAGE_KEY = 'pantry:data'
const SESSION_KEY = 'pantry:household'
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

function loadData() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? { households: [], items: [] }
  } catch {
    return { households: [], items: [] }
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function newId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  const bytes = new Uint8Array(16)
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function generateCode() {
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)]
  }
  return code
}

export function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY))
  } catch {
    return null
  }
}

export function setSession(household) {
  if (household) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(household))
  } else {
    localStorage.removeItem(SESSION_KEY)
  }
}

export async function createHousehold() {
  if (isCloud) {
    const code = generateCode()
    const { data, error } = await supabase
      .from('households')
      .insert({ code })
      .select()
      .single()
    if (error) throw error
    return { id: data.id, code: data.code }
  }

  const data = loadData()
  const household = { id: newId(), code: generateCode() }
  data.households.push(household)
  saveData(data)
  return household
}

export async function findHouseholdByCode(code) {
  const normalized = code.trim().toUpperCase()
  if (isCloud) {
    const { data, error } = await supabase
      .from('households')
      .select('id, code')
      .eq('code', normalized)
      .maybeSingle()
    if (error) throw error
    return data
  }

  const data = loadData()
  return data.households.find((h) => h.code === normalized) ?? null
}

export async function getItems(householdId) {
  if (isCloud) {
    const { data, error } = await supabase
      .from('items')
      .select('*')
      .eq('household_id', householdId)
      .order('created_at', { ascending: true })
    if (error) throw error
    return data
  }

  const data = loadData()
  return data.items.filter((i) => i.household_id === householdId)
}

export async function addItem(householdId, { name, category = 'Other', quantity = 1, unit = null }) {
  if (isCloud) {
    const { data, error } = await supabase
      .from('items')
      .insert({ household_id: householdId, name, category, quantity, unit })
      .select()
      .single()
    if (error) throw error
    return data
  }

  const data = loadData()
  const item = {
    id: newId(),
    household_id: householdId,
    name,
    category,
    quantity,
    unit,
    status: 'in_stock',
    created_at: new Date().toISOString(),
  }
  data.items.push(item)
  saveData(data)
  return item
}

export async function updateItem(itemId, patch) {
  if (isCloud) {
    const { data, error } = await supabase
      .from('items')
      .update({ ...patch, updated_at: new Date().toISOString() })
      .eq('id', itemId)
      .select()
      .single()
    if (error) throw error
    return data
  }

  const data = loadData()
  const item = data.items.find((i) => i.id === itemId)
  if (!item) throw new Error('Item not found')
  Object.assign(item, patch)
  saveData(data)
  return item
}

export async function reassignCategory(householdId, fromCategory, toCategory = 'Other') {
  if (isCloud) {
    const { error } = await supabase
      .from('items')
      .update({ category: toCategory, updated_at: new Date().toISOString() })
      .eq('household_id', householdId)
      .eq('category', fromCategory)
    if (error) throw error
    return
  }

  const data = loadData()
  data.items.forEach((i) => {
    if (i.household_id === householdId && i.category === fromCategory) {
      i.category = toCategory
    }
  })
  saveData(data)
}

export function replaceLocalItems(householdId, importedItems) {
  const data = loadData()
  const existing = new Set(data.items.map((i) => `${i.household_id}:${i.name.toLowerCase()}`))
  importedItems.forEach((i) => {
    if (!existing.has(`${householdId}:${i.name.toLowerCase()}`)) {
      data.items.push({ ...i, id: newId(), household_id: householdId })
    }
  })
  saveData(data)
}

export async function deleteItem(itemId) {
  if (isCloud) {
    const { error } = await supabase.from('items').delete().eq('id', itemId)
    if (error) throw error
    return
  }

  const data = loadData()
  data.items = data.items.filter((i) => i.id !== itemId)
  saveData(data)
}
