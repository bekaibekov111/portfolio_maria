import {
  applyApiSecurityHeaders,
  checkRateLimit,
  clearAdminCookie,
  createAdminToken,
  safeCompare,
  setAdminCookie,
  verifyAdminRequest,
} from './_security.js'

export default async function handler(req: any, res: any) {
  applyApiSecurityHeaders(res)

  if (req.method === 'GET') {
    const session = verifyAdminRequest(req)
    if (!session) {
      return res.status(401).json({ ok: false })
    }
    return res.status(200).json({ ok: true, user: session.sub })
  }

  if (req.method === 'DELETE') {
    clearAdminCookie(res)
    return res.status(200).json({ ok: true })
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', ['GET', 'POST', 'DELETE'])
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const rate = checkRateLimit(req, 'auth', 5, 15 * 60 * 1000)
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec))
    return res.status(429).json({
      ok: false,
      error: `Слишком много попыток входа. Попробуйте снова через ${Math.ceil(rate.retryAfterSec / 60)} мин.`,
    })
  }

  const { login, password } = req.body || {}
  const expectedLogin = process.env.ADMIN_LOGIN || 'maria'
  const expectedPassword = process.env.ADMIN_PASSWORD || 'maria2026'

  if (
    typeof login === 'string' &&
    typeof password === 'string' &&
    safeCompare(login.trim().toLowerCase(), expectedLogin.trim().toLowerCase()) &&
    safeCompare(password, expectedPassword)
  ) {
    const token = createAdminToken(expectedLogin)
    setAdminCookie(res, token)
    return res.status(200).json({ ok: true, user: expectedLogin, token })
  }

  return res.status(401).json({ ok: false, error: 'Неверный логин или пароль' })
}
