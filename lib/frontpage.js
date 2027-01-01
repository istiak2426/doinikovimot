// Shared front-page section order (admin builder + homepage).
// Persistence: PUT/GET /api/settings (Supabase `site_settings` table, see
// supabase/site_settings.sql) so every visitor sees the saved order.
// Until that table exists, the order is kept in localStorage as a fallback
// (that browser only) and the homepage still reads it.

export const DEFAULT_SECTION_ORDER = [
  'Politics',
  'Economy',
  'Sports',
  'Entertainment',
  'Satire',
  'Opinion',
]

export const CATEGORY_LABELS = {
  Politics: { bn: 'রাজনীতি', en: 'Politics' },
  Economy: { bn: 'অর্থনীতি', en: 'Economy' },
  Sports: { bn: 'খেলা', en: 'Sports' },
  Entertainment: { bn: 'বিনোদন', en: 'Entertainment' },
  Satire: { bn: 'রসবোধ', en: 'Satire' },
  Opinion: { bn: 'অভিমত', en: 'Opinion' },
}

export const SECTION_ORDER_STORAGE_KEY = 'doinik-frontpage-section-order'

// Keep only known sections, in the given order, then append any missing ones.
export function normalizeSectionOrder(order) {
  const valid = Array.isArray(order)
    ? order.filter(
        (c, i) => DEFAULT_SECTION_ORDER.includes(c) && order.indexOf(c) === i
      )
    : []
  return [
    ...valid,
    ...DEFAULT_SECTION_ORDER.filter((c) => !valid.includes(c)),
  ]
}

export function loadLocalSectionOrder() {
  try {
    const raw = window.localStorage.getItem(SECTION_ORDER_STORAGE_KEY)
    return raw ? normalizeSectionOrder(JSON.parse(raw)) : null
  } catch {
    return null
  }
}

export function saveLocalSectionOrder(order) {
  try {
    window.localStorage.setItem(
      SECTION_ORDER_STORAGE_KEY,
      JSON.stringify(normalizeSectionOrder(order))
    )
  } catch {}
}

// Server first (all visitors), localStorage fallback (this browser only).
export async function fetchSectionOrder() {
  try {
    const res = await fetch('/api/settings', { cache: 'no-store' })
    if (res.ok) {
      const json = await res.json()
      if (json.sectionOrder) return normalizeSectionOrder(json.sectionOrder)
    }
  } catch {}
  return loadLocalSectionOrder() || [...DEFAULT_SECTION_ORDER]
}

// Always saves locally; also tries the server. Returns { server: boolean }.
export async function saveSectionOrder(order, accessToken) {
  const normalized = normalizeSectionOrder(order)
  saveLocalSectionOrder(normalized)
  try {
    const res = await fetch('/api/settings', {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify({ sectionOrder: normalized }),
    })
    return { server: res.ok }
  } catch {
    return { server: false }
  }
}
