import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'
import path from 'node:path'

const TMP_FILE = path.join('/tmp', 'portfolio_maria_data.json')

function getSupabase() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key || url.includes('placeholder')) return null
  return createClient(url, key)
}

export default async function handler(req: any, res: any) {
  const supabase = getSupabase()

  if (req.method === 'GET') {
    if (supabase) {
      const { data, error } = await supabase
        .from('portfolio_settings')
        .select('payload')
        .eq('id', 'maria')
        .maybeSingle()
      if (!error && data?.payload) {
        return res.status(200).json({ data: data.payload, source: 'supabase' })
      }
    }

    try {
      if (fs.existsSync(TMP_FILE)) {
        const raw = fs.readFileSync(TMP_FILE, 'utf-8')
        return res.status(200).json({ data: JSON.parse(raw), source: 'tmp' })
      }
    } catch {
      // ignore
    }
    return res.status(200).json({ data: null, source: 'default' })
  }

  if (req.method === 'POST') {
    const payload = req.body?.data
    if (!payload) {
      return res.status(400).json({ error: 'Missing data payload' })
    }

    if (supabase) {
      const { error } = await supabase
        .from('portfolio_settings')
        .upsert({ id: 'maria', payload, updated_at: new Date().toISOString() })
      if (!error) {
        return res.status(200).json({ ok: true, source: 'supabase' })
      }
    }

    try {
      fs.writeFileSync(TMP_FILE, JSON.stringify(payload), 'utf-8')
    } catch {
      // ignore
    }
    return res.status(200).json({ ok: true, source: 'tmp' })
  }

  res.setHeader('Allow', ['GET', 'POST'])
  return res.status(405).json({ error: 'Method not allowed' })
}
