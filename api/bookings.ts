import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'
import path from 'node:path'

const TMP_FILE = path.join('/tmp', 'portfolio_maria_bookings.json')

function getSupabase() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key || url.includes('placeholder')) return null
  return createClient(url, key)
}

function readTmp(): any[] {
  try {
    if (fs.existsSync(TMP_FILE)) {
      return JSON.parse(fs.readFileSync(TMP_FILE, 'utf-8'))
    }
  } catch {
    // ignore
  }
  return []
}

function writeTmp(items: any[]) {
  try {
    fs.writeFileSync(TMP_FILE, JSON.stringify(items), 'utf-8')
  } catch {
    // ignore
  }
}

export default async function handler(req: any, res: any) {
  const supabase = getSupabase()

  if (req.method === 'GET') {
    if (supabase) {
      const { data, error } = await supabase
        .from('booking_requests')
        .select('*')
        .order('created_at', { ascending: false })
      if (!error && data) {
        const bookings = data.map((row: any) => ({
          id: row.id,
          name: row.name,
          contact: row.contact,
          format: row.format,
          date: row.shoot_date,
          message: row.message,
          createdAt: row.created_at_label || row.created_at,
        }))
        return res.status(200).json({ bookings, source: 'supabase' })
      }
    }
    return res.status(200).json({ bookings: readTmp(), source: 'tmp' })
  }

  if (req.method === 'POST') {
    const item = req.body
    if (!item?.name || !item?.contact) {
      return res.status(400).json({ error: 'Name and contact are required' })
    }

    if (supabase) {
      const { error } = await supabase.from('booking_requests').insert({
        id: item.id,
        name: item.name,
        contact: item.contact,
        format: item.format || 'Не выбран',
        shoot_date: item.date || '',
        message: item.message || '',
        created_at_label: item.createdAt || new Date().toLocaleString('ru-RU'),
      })
      if (!error) {
        return res.status(201).json({ ok: true, source: 'supabase' })
      }
    }

    const current = readTmp()
    writeTmp([item, ...current])
    return res.status(201).json({ ok: true, source: 'tmp' })
  }

  if (req.method === 'DELETE') {
    const id = req.query?.id
    if (!id) {
      return res.status(400).json({ error: 'Missing id' })
    }

    if (supabase) {
      await supabase.from('booking_requests').delete().eq('id', id)
    }

    const next = readTmp().filter((b: any) => b.id !== id)
    writeTmp(next)
    return res.status(200).json({ ok: true })
  }

  res.setHeader('Allow', ['GET', 'POST', 'DELETE'])
  return res.status(405).json({ error: 'Method not allowed' })
}
