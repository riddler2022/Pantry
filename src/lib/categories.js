import { supabase, isCloud } from './supabase'
import { DEFAULT_CATEGORIES } from './constants'
import { reassignCategory } from './db'

const CAT_KEY = 'pantry:categories'

function loadAll() {
  try {
    return JSON.parse(localStorage.getItem(CAT_KEY)) ?? {}
  } catch {
    return {}
  }
}

function saveAll(all) {
  localStorage.setItem(CAT_KEY, JSON.stringify(all))
}

function entry(all, householdId) {
  return all[householdId] ?? { custom: [], hidden: [] }
}

export async function getCategories(householdId) {
  if (isCloud) {
    const [customRes, hiddenRes] = await Promise.all([
      supabase
        .from('custom_categories')
        .select('name, emoji')
        .eq('household_id', householdId)
        .order('created_at', { ascending: true }),
      supabase.from('hidden_categories').select('category_id').eq('household_id', householdId),
    ])
    if (customRes.error) throw customRes.error
    if (hiddenRes.error) throw hiddenRes.error
    const hidden = new Set(hiddenRes.data.map((r) => r.category_id))
    return [
      ...DEFAULT_CATEGORIES.filter((c) => !hidden.has(c.id)),
      ...customRes.data.map((r) => ({ id: r.name, emoji: r.emoji, custom: true })),
    ]
  }

  const e = entry(loadAll(), householdId)
  return [
    ...DEFAULT_CATEGORIES.filter((c) => !e.hidden.includes(c.id)),
    ...e.custom.map((c) => ({ ...c, custom: true })),
  ]
}

export async function importCategories(householdId, exported) {
  if (!Array.isArray(exported) || exported.length === 0) return

  const customs = exported.filter(
    (c) => c?.id && !DEFAULT_CATEGORIES.some((d) => d.id === c.id)
  )
  const hidden = DEFAULT_CATEGORIES.map((d) => d.id).filter(
    (id) => id !== 'Other' && !exported.some((c) => c.id === id)
  )

  if (isCloud) {
    if (customs.length > 0) {
      const { error } = await supabase
        .from('custom_categories')
        .upsert(
          customs.map((c) => ({ household_id: householdId, name: c.id, emoji: c.emoji ?? '📦' })),
          { onConflict: 'household_id,name' }
        )
      if (error) throw error
    }
    if (hidden.length > 0) {
      const { error } = await supabase
        .from('hidden_categories')
        .upsert(
          hidden.map((id) => ({ household_id: householdId, category_id: id })),
          { onConflict: 'household_id,category_id' }
        )
      if (error) throw error
    }
    return
  }

  const all = loadAll()
  const e = entry(all, householdId)
  customs.forEach((c) => {
    if (!e.custom.some((x) => x.id.toLowerCase() === c.id.toLowerCase())) {
      e.custom.push({ id: c.id, emoji: c.emoji ?? '📦' })
    }
  })
  hidden.forEach((id) => {
    if (!e.hidden.includes(id)) e.hidden.push(id)
  })
  all[householdId] = e
  saveAll(all)
}

export async function updateCategory(householdId, original, { name, emoji }) {
  const newName = name.trim()
  if (!newName) throw new Error('Category name is required')
  const newEmoji = emoji?.trim() || original.emoji

  if (newName === original.id && newEmoji === original.emoji) return

  const existing = await getCategories(householdId)
  if (existing.some((c) => c.id !== original.id && c.id.toLowerCase() === newName.toLowerCase())) {
    throw new Error('A category with that name already exists')
  }

  const isStoredCustom = Boolean(original.custom)
  const isDefault = !isStoredCustom && DEFAULT_CATEGORIES.some((c) => c.id === original.id)

  if (isCloud) {
    if (isDefault) {
      const { error: hideError } = await supabase
        .from('hidden_categories')
        .upsert({ household_id: householdId, category_id: original.id }, {
          onConflict: 'household_id,category_id',
        })
      if (hideError) throw hideError
      const { error: upsertError } = await supabase
        .from('custom_categories')
        .upsert({ household_id: householdId, name: newName, emoji: newEmoji }, {
          onConflict: 'household_id,name',
        })
      if (upsertError) throw upsertError
    } else {
      if (newName !== original.id) {
        const { error: deleteError } = await supabase
          .from('custom_categories')
          .delete()
          .eq('household_id', householdId)
          .eq('name', original.id)
        if (deleteError) throw deleteError
      }
      const { error: upsertError } = await supabase
        .from('custom_categories')
        .upsert({ household_id: householdId, name: newName, emoji: newEmoji }, {
          onConflict: 'household_id,name',
        })
      if (upsertError) throw upsertError
    }
  } else {
    const all = loadAll()
    const e = entry(all, householdId)
    if (isDefault) {
      if (!e.hidden.includes(original.id)) e.hidden.push(original.id)
      e.custom = e.custom.filter((c) => c.id.toLowerCase() !== newName.toLowerCase())
      e.custom.push({ id: newName, emoji: newEmoji })
    } else {
      e.custom = e.custom.map((c) => (c.id === original.id ? { id: newName, emoji: newEmoji } : c))
    }
    all[householdId] = e
    saveAll(all)
  }

  if (newName !== original.id) {
    await reassignCategory(householdId, original.id, newName)
  }
}

export async function addCustomCategory(householdId, { name, emoji }) {
  const displayName = name.trim()
  if (!displayName) throw new Error('Category name is required')

  const existing = await getCategories(householdId)
  if (existing.some((c) => c.id.toLowerCase() === displayName.toLowerCase())) {
    throw new Error('That category already exists')
  }

  if (isCloud) {
    const { error } = await supabase
      .from('custom_categories')
      .insert({ household_id: householdId, name: displayName, emoji })
    if (error) throw error
    return
  }

  const all = loadAll()
  const e = entry(all, householdId)
  e.custom.push({ id: displayName, emoji })
  all[householdId] = e
  saveAll(all)
}

export async function deleteCategory(householdId, category) {
  if (category.id === 'Other') throw new Error('The Other category cannot be removed')

  const isStoredCustom = Boolean(category.custom)

  if (isCloud) {
    if (!isStoredCustom && DEFAULT_CATEGORIES.some((c) => c.id === category.id)) {
      const { error } = await supabase
        .from('hidden_categories')
        .insert({ household_id: householdId, category_id: category.id })
      if (error) throw error
    } else {
      const { error } = await supabase
        .from('custom_categories')
        .delete()
        .eq('household_id', householdId)
        .eq('name', category.id)
      if (error) throw error
    }
  } else {
    const all = loadAll()
    const e = entry(all, householdId)
    if (!isStoredCustom && DEFAULT_CATEGORIES.some((c) => c.id === category.id)) {
      if (!e.hidden.includes(category.id)) e.hidden.push(category.id)
    } else {
      e.custom = e.custom.filter((c) => c.id !== category.id)
    }
    all[householdId] = e
    saveAll(all)
  }

  await reassignCategory(householdId, category.id)
}
