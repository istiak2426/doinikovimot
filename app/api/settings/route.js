import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import { normalizeSectionOrder } from '@/lib/frontpage'

// Front-page section order, stored in Supabase `site_settings`
// (key = 'frontpage_section_order', value = JSON array of category names).
// One-time setup: run supabase/site_settings.sql in the Supabase SQL editor.
// Until then these return 501 and the client falls back to localStorage.

const KEY = 'frontpage_section_order'

export async function GET() {
  const { data, error } = await supabase
    .from('site_settings')
    .select('value')
    .eq('key', KEY)
    .maybeSingle()

  if (error) {
    return NextResponse.json(
      { success: false, error: error.message, hint: 'Run supabase/site_settings.sql in Supabase' },
      { status: 501 }
    )
  }
  return NextResponse.json({
    success: true,
    sectionOrder: data?.value ? normalizeSectionOrder(data.value) : null,
  })
}

export async function PUT(request) {
  try {
    const body = await request.json()
    const sectionOrder = normalizeSectionOrder(body.sectionOrder)
    // Forward the admin's Supabase session so RLS sees an authenticated
    // user (write policy is authenticated-only; reads are public).
    const auth = request.headers.get('authorization')
    const client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL ||
        'https://imnhzvldzxzxbcnklclk.supabase.co',
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'dummy-anon-key',
      auth ? { global: { headers: { Authorization: auth } } } : undefined
    )
    const { error } = await client.from('site_settings').upsert(
      { key: KEY, value: sectionOrder, updated_at: new Date().toISOString() },
      { onConflict: 'key' }
    )
    if (error) throw error
    return NextResponse.json({ success: true, sectionOrder })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message, hint: 'Run supabase/site_settings.sql in Supabase' },
      { status: 501 }
    )
  }
}
