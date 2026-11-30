import { createClient } from '@supabase/supabase-js'
import fs from 'node:fs'
import path from 'node:path'
import {
  applyApiSecurityHeaders,
  checkRateLimit,
  sanitizeText,
  verifyAdminRequest,
} from './_security.js'

const TMP_FILE = path.join('/tmp', 'portfolio_maria_bookings.json')
const MAX_TMP_BOOKINGS = 200

function getSupabaseForWrite() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key || url.includes('placeholder')) return null
  return createClient(url, key)
}

function readTmp(): any[] {
  try {
    if (fs.existsSync(TMP_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(TMP_FILE, 'utf-8'))
      return Array.isArray(parsed) ? parsed : []
    }
  } catch {
    // ignore
  }
  return []
}

function writeTmp(items: any[]) {
  try {
    fs.writeFileSync(TMP_FILE, JSON.stringify(items.slice(0, MAX_TMP_BOOKINGS)), 'utf-8')
  } catch {
    // ignore
  }
}

export default async function handler(req: any, res: any) {
  applyApiSecurityHeaders(res)
  const supabase = getSupabaseForWrite()

  if (req.method === 'GET') {
    const admin = verifyAdminRequest(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized: admin authentication required' })
    }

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
    // Honeypot anti-bot field: silently accept without storing
    if (typeof req.body?.website === 'string' && req.body.website.trim() !== '') {
      return res.status(200).json({ ok: true })
    }

    const rate = checkRateLimit(req, 'bookings', 5, 15 * 60 * 1000)
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSec))
      return res.status(429).json({
        error: `Слишком много заявок. Попробуйте снова через ${Math.ceil(rate.retryAfterSec / 60)} мин.`,
      })
    }

    const name = sanitizeText(req.body?.name, 80)
    const contact = sanitizeText(req.body?.contact, 100)
    const format = sanitizeText(req.body?.format, 80) || 'Не выбран'
    const date = sanitizeText(req.body?.date, 40) || 'По договоренности'
    const message = sanitizeText(req.body?.message, 1000)
    const id = sanitizeText(req.body?.id, 60) || `book-${Date.now()}`
    const createdAt =
      sanitizeText(req.body?.createdAt, 60) || new Date().toLocaleString('ru-RU')

    if (!name || !contact) {
      return res.status(400).json({ error: 'Name and contact are required' })
    }

    const sanitizedItem = {
      id,
      name,
      contact,
      format,
      date,
      message,
      createdAt,
    }

    if (supabase) {
      const { error } = await supabase.from('booking_requests').insert({
        id: sanitizedItem.id,
        name: sanitizedItem.name,
        contact: sanitizedItem.contact,
        format: sanitizedItem.format,
        shoot_date: sanitizedItem.date,
        message: sanitizedItem.message,
        created_at_label: sanitizedItem.createdAt,
      })
      if (!error) {
        return res.status(201).json({ ok: true, source: 'supabase' })
      }
    }

    const current = readTmp()
    writeTmp([sanitizedItem, ...current])
    return res.status(201).json({ ok: true, source: 'tmp' })
  }

  if (req.method === 'DELETE') {
    const admin = verifyAdminRequest(req)
    if (!admin) {
      return res.status(401).json({ error: 'Unauthorized: admin authentication required' })
    }

    const id = sanitizeText(req.query?.id, 60)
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
