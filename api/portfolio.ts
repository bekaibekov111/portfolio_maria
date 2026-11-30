import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'
import path from 'node:path'
import {
  applyApiSecurityHeaders,
  sanitizeProfilePayload,
  verifyAdminRequest,
} from './_security.js'

const TMP_FILE = path.join('/tmp', 'portfolio_maria_data.json')

function getSupabaseForRead() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key || url.includes('placeholder')) return null
  return createClient(url, key)
}

function getSupabaseForWrite() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key || url.includes('placeholder')) return null
  return createClient(url, key)
}

export default async function handler(req: any, res: any) {
  applyApiSecurityHeaders(res)

  if (req.method === 'GET') {
    const supabase = getSupabaseForRead()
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
    const admin = verifyAdminRequest(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized: admin authentication required' })
    }

    const sanitized = sanitizeProfilePayload(req.body?.data)
    if (!sanitized) {
      return res.status(400).json({ error: 'Invalid or missing data payload' })
    }

    const supabase = getSupabaseForWrite()
    if (supabase) {
      const { error } = await supabase
        .from('portfolio_settings')
        .upsert({ id: 'maria', payload: sanitized, updated_at: new Date().toISOString() })
      if (!error) {
        return res.status(200).json({ ok: true, source: 'supabase' })
      }
    }

    try {
      fs.writeFileSync(TMP_FILE, JSON.stringify(sanitized), 'utf-8')
    } catch {
      // ignore
    }
    return res.status(200).json({ ok: true, source: 'tmp' })
  }

  res.setHeader('Allow', ['GET', 'POST'])
  return res.status(405).json({ error: 'Method not allowed' })
}
