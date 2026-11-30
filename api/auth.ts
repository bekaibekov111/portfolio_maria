export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', ['POST'])
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const { login, password } = req.body || {}
  const expectedLogin = process.env.ADMIN_LOGIN || 'maria'
  const expectedPassword = process.env.ADMIN_PASSWORD || 'maria2026'

  if (
    typeof login === 'string' &&
    typeof password === 'string' &&
    login.trim().toLowerCase() === expectedLogin.toLowerCase() &&
    password === expectedPassword
  ) {
    return res.status(200).json({ ok: true, user: expectedLogin })
  }

  return res.status(401).json({ ok: false, error: 'Неверный логин или пароль' })
}
