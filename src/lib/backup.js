import { supabase, isCloud } from './supabase'
import { importCategories } from './categories'
import { replaceLocalItems } from './db'

export function downloadBackup(household, items, categories) {
  const payload = {
    app: 'pantry',
    version: 1,
    exportedAt: new Date().toISOString(),
    household: { code: household.code },
    categories,
    items,
  }
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `pantry-backup-${household.code}.json`
  a.click()
  URL.revokeObjectURL(url)
}

export async function importBackup(file, household) {
  const data = JSON.parse(await file.text())
  if (data?.app !== 'pantry' || !Array.isArray(data.items)) {
    throw new Error('That file is not a Pantry backup')
  }

  const items = data.items.map((i) => ({
    name: i.name,
    category: i.category,
    quantity: i.quantity,
    unit: i.unit,
    status: i.status,
  }))

  if (isCloud) {
    if (items.length > 0) {
      const rows = items.map((i) => ({ ...i, household_id: household.id }))
      const { error } = await supabase.from('items').insert(rows)
      if (error) throw error
    }
  } else {
    replaceLocalItems(household.id, items)
  }

  await importCategories(household.id, data.categories)
  return items.length
}
