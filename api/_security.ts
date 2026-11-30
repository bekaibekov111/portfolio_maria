import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'

const COOKIE_NAME = 'maria_admin_token'
const TOKEN_TTL_MS = 8 * 60 * 60 * 1000 // 8 hours
const RATE_LIMIT_FILE = path.join('/tmp', 'portfolio_maria_ratelimit.json')
const MAX_IMAGE_DATA_URI_BYTES = 2.5 * 1024 * 1024

type RateLimitEntry = {
  count: number
  resetAt: number
}

const memoryRateLimits = new Map<string, RateLimitEntry>()

function getSigningSecret(): string {
  return (
    process.env.ADMIN_JWT_SECRET ||
    process.env.ADMIN_PASSWORD ||
    'maria-portfolio-default-hmac-secret-2026'
  )
}

export function safeCompare(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a, 'utf8').digest()
  const hashB = crypto.createHash('sha256').update(b, 'utf8').digest()
  return crypto.timingSafeEqual(hashA, hashB)
}

export function createAdminToken(user: string): string {
  const now = Date.now()
  const payload = {
    sub: user,
    iat: now,
    exp: now + TOKEN_TTL_MS,
  }
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const signature = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url')
  return `${encodedPayload}.${signature}`
}

function parseCookies(cookieHeader: unknown): Record<string, string> {
  if (typeof cookieHeader !== 'string' || !cookieHeader) return {}
  const out: Record<string, string> = {}
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=')
    if (idx === -1) continue
    const k = part.slice(0, idx).trim()
    const v = part.slice(idx + 1).trim()
    if (k) out[k] = decodeURIComponent(v)
  }
  return out
}

export function verifyAdminToken(token: string | undefined): { sub: string } | null {
  if (!token || typeof token !== 'string') return null
  const dotIdx = token.indexOf('.')
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null

  const encodedPayload = token.slice(0, dotIdx)
  const signature = token.slice(dotIdx + 1)

  const expectedSig = crypto
    .createHmac('sha256', getSigningSecret())
    .update(encodedPayload)
    .digest('base64url')

  if (!safeCompare(signature, expectedSig)) return null

  try {
    const decoded = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as {
      sub?: unknown
      exp?: unknown
    }
    if (typeof decoded.sub !== 'string' || typeof decoded.exp !== 'number') return null
    if (Date.now() > decoded.exp) return null
    return { sub: decoded.sub }
  } catch {
    return null
  }
}

export function verifyAdminRequest(req: any): { sub: string } | null {
  const authHeader = req.headers?.authorization
  if (typeof authHeader === 'string' && authHeader.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim()
    const verified = verifyAdminToken(bearer)
    if (verified) return verified
  }

  const cookies = parseCookies(req.headers?.cookie)
  if (cookies[COOKIE_NAME]) {
    return verifyAdminToken(cookies[COOKIE_NAME])
  }

  return null
}

export function setAdminCookie(res: any, token: string): void {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)
  const parts = [
    `${COOKIE_NAME}=${encodeURIComponent(token)}`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/api',
    `Max-Age=${Math.floor(TOKEN_TTL_MS / 1000)}`,
  ]
  if (isProd) parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

export function clearAdminCookie(res: any): void {
  const isProd = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL)
  const parts = [
    `${COOKIE_NAME}=`,
    'HttpOnly',
    'SameSite=Strict',
    'Path=/api',
    'Max-Age=0',
  ]
  if (isProd) parts.push('Secure')
  res.setHeader('Set-Cookie', parts.join('; '))
}

export function applyApiSecurityHeaders(res: any): void {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0')
}

function getClientIp(req: any): string {
  const xff = req.headers?.['x-forwarded-for']
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim()
  }
  const realIp = req.headers?.['x-real-ip']
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim()
  }
  return req.socket?.remoteAddress || 'unknown'
}

function loadRateLimitsFromDisk(): Record<string, RateLimitEntry> {
  try {
    if (fs.existsSync(RATE_LIMIT_FILE)) {
      return JSON.parse(fs.readFileSync(RATE_LIMIT_FILE, 'utf8')) as Record<string, RateLimitEntry>
    }
  } catch {
    // ignore
  }
  return {}
}

function saveRateLimitsToDisk(store: Record<string, RateLimitEntry>): void {
  try {
    fs.writeFileSync(RATE_LIMIT_FILE, JSON.stringify(store), 'utf8')
  } catch {
    // ignore
  }
}

export function checkRateLimit(
  req: any,
  bucket: string,
  maxAttempts: number,
  windowMs: number
): { allowed: boolean; retryAfterSec: number } {
  const ip = getClientIp(req)
  const key = `${bucket}:${ip}`
  const now = Date.now()

  const diskStore = loadRateLimitsFromDisk()
  let entry = memoryRateLimits.get(key) || diskStore[key]

  if (!entry || now > entry.resetAt) {
    entry = { count: 1, resetAt: now + windowMs }
  } else {
    entry = { count: entry.count + 1, resetAt: entry.resetAt }
  }

  memoryRateLimits.set(key, entry)
  diskStore[key] = entry

  // Cleanup expired keys periodically to keep disk store tiny
  for (const [k, v] of Object.entries(diskStore)) {
    if (now > v.resetAt) delete diskStore[k]
  }
  saveRateLimitsToDisk(diskStore)

  if (entry.count > maxAttempts) {
    return {
      allowed: false,
      retryAfterSec: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    }
  }

  return { allowed: true, retryAfterSec: 0 }
}

export function sanitizeText(input: unknown, maxLen: number): string {
  if (typeof input !== 'string') return ''
  return input
    .replace(/<[^>]*>/g, '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .trim()
    .slice(0, maxLen)
}

export function sanitizeExternalUrl(input: unknown): string {
  if (typeof input !== 'string') return ''
  const trimmed = input.trim().slice(0, 500)
  if (!trimmed) return ''
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    // ignore invalid URL
  }
  return ''
}

export function sanitizeImageUrl(input: unknown): string {
  if (typeof input !== 'string') return ''
  const trimmed = input.trim()
  if (!trimmed) return ''

  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    if (Buffer.byteLength(trimmed, 'utf8') <= MAX_IMAGE_DATA_URI_BYTES) {
      return trimmed
    }
    return ''
  }

  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:') {
      return parsed.toString().slice(0, 1000)
    }
  } catch {
    // ignore invalid URL
  }
  return ''
}

function sanitizeHexColor(input: unknown, fallback: string): string {
  if (typeof input === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(input.trim())) {
    return input.trim()
  }
  return fallback
}

export function sanitizeProfilePayload(raw: any): Record<string, any> | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null

  const works = Array.isArray(raw.works)
    ? raw.works.slice(0, 50).map((w: any, idx: number) => ({
        id: sanitizeText(w?.id, 60) || `work-${Date.now()}-${idx}`,
        title: sanitizeText(w?.title, 120),
        category: sanitizeText(w?.category, 60),
        year: sanitizeText(w?.year, 16),
        description: sanitizeText(w?.description, 500),
        imageUrl: sanitizeImageUrl(w?.imageUrl),
        frameColor: sanitizeHexColor(w?.frameColor, '#ff477e'),
      }))
    : []

  const services = Array.isArray(raw.services)
    ? raw.services.slice(0, 10).map((s: any, idx: number) => ({
        id: sanitizeText(s?.id, 60) || `srv-${idx + 1}`,
        code: sanitizeText(s?.code, 10) || String(idx + 1).padStart(2, '0'),
        title: sanitizeText(s?.title, 80),
        price: sanitizeText(s?.price, 60),
        description: sanitizeText(s?.description, 400),
        cardColor: sanitizeHexColor(s?.cardColor, '#ff8b73'),
      }))
    : []

  const facts = Array.isArray(raw.facts)
    ? raw.facts.slice(0, 6).map((f: any) => ({
        value: sanitizeText(f?.value, 30),
        label: sanitizeText(f?.label, 40),
      }))
    : []

  const steps = Array.isArray(raw.steps)
    ? raw.steps.slice(0, 8).map((st: any, idx: number) => ({
        number: sanitizeText(st?.number, 10) || String(idx + 1).padStart(2, '0'),
        title: sanitizeText(st?.title, 80),
        description: sanitizeText(st?.description, 300),
      }))
    : []

  const marqueeItems = Array.isArray(raw.marqueeItems)
    ? raw.marqueeItems
        .slice(0, 20)
        .map((m: unknown) => sanitizeText(m, 50))
        .filter(Boolean)
    : []

  const includedItems = Array.isArray(raw.includedItems)
    ? raw.includedItems
        .slice(0, 10)
        .map((m: unknown) => sanitizeText(m, 120))
        .filter(Boolean)
    : []

  return {
    name: sanitizeText(raw.name, 80),
    brandLogoMain: sanitizeText(raw.brandLogoMain, 40),
    brandLogoSub: sanitizeText(raw.brandLogoSub, 40),
    heroCity: sanitizeText(raw.heroCity, 60),
    heroTravel: sanitizeText(raw.heroTravel, 100),
    heroTitleStart: sanitizeText(raw.heroTitleStart, 100),
    heroTitleAccent: sanitizeText(raw.heroTitleAccent, 100),
    heroDescription: sanitizeText(raw.heroDescription, 600),
    stickerNumber: sanitizeText(raw.stickerNumber, 16),
    stickerLabel: sanitizeText(raw.stickerLabel, 60),
    portraitUrl: sanitizeImageUrl(raw.portraitUrl),
    marqueeItems,
    worksTitleStart: sanitizeText(raw.worksTitleStart, 100),
    worksTitleAccent: sanitizeText(raw.worksTitleAccent, 100),
    worksIntro: sanitizeText(raw.worksIntro, 300),
    works,
    servicesTitleStart: sanitizeText(raw.servicesTitleStart, 100),
    servicesTitleAccent: sanitizeText(raw.servicesTitleAccent, 100),
    services,
    includedItems,
    aboutPhotoMain: sanitizeImageUrl(raw.aboutPhotoMain),
    aboutPhotoSecond: sanitizeImageUrl(raw.aboutPhotoSecond),
    aboutBadge: sanitizeText(raw.aboutBadge, 60),
    aboutKicker: sanitizeText(raw.aboutKicker, 80),
    aboutTitleStart: sanitizeText(raw.aboutTitleStart, 100),
    aboutTitleAccent: sanitizeText(raw.aboutTitleAccent, 100),
    aboutText: sanitizeText(raw.aboutText, 1200),
    aboutTextSecondary: sanitizeText(raw.aboutTextSecondary, 1200),
    facts,
    stepsTitleStart: sanitizeText(raw.stepsTitleStart, 100),
    stepsTitleAccent: sanitizeText(raw.stepsTitleAccent, 100),
    steps,
    reviewBadge: sanitizeText(raw.reviewBadge, 40),
    reviewQuote: sanitizeText(raw.reviewQuote, 500),
    reviewAuthor: sanitizeText(raw.reviewAuthor, 120),
    bookingKicker: sanitizeText(raw.bookingKicker, 60),
    bookingTitleStart: sanitizeText(raw.bookingTitleStart, 100),
    bookingTitleAccent: sanitizeText(raw.bookingTitleAccent, 100),
    bookingDescription: sanitizeText(raw.bookingDescription, 500),
    email: sanitizeText(raw.email, 120),
    phone: sanitizeText(raw.phone, 40),
    instagramUrl: sanitizeExternalUrl(raw.instagramUrl),
    telegramUrl: sanitizeExternalUrl(raw.telegramUrl),
    whatsappUrl: sanitizeExternalUrl(raw.whatsappUrl),
    facebookUrl: sanitizeExternalUrl(raw.facebookUrl),
    footerLocation: sanitizeText(raw.footerLocation, 80),
  }
}
