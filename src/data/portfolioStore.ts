export interface PhotoWork {
  id: string
  title: string
  category: string
  year: string
  description: string
  imageUrl: string
  frameColor?: string
}

export interface ServiceItem {
  id: string
  code: string
  title: string
  price: string
  description: string
  cardColor?: string
}

export interface StepItem {
  number: string
  title: string
  description: string
}

export interface FactItem {
  value: string
  label: string
}

export interface BookingRequest {
  id: string
  name: string
  contact: string
  format: string
  date: string
  message: string
  createdAt: string
}

export interface PhotographerProfile {
  name: string
  brandLogoMain: string
  brandLogoSub: string
  heroCity: string
  heroTravel: string
  heroTitleStart: string
  heroTitleAccent: string
  heroDescription: string
  stickerNumber: string
  stickerLabel: string
  portraitUrl: string
  marqueeItems: string[]
  worksTitleStart: string
  worksTitleAccent: string
  worksIntro: string
  works: PhotoWork[]
  servicesTitleStart: string
  servicesTitleAccent: string
  services: ServiceItem[]
  includedItems: string[]
  aboutPhotoMain: string
  aboutPhotoSecond: string
  aboutBadge: string
  aboutKicker: string
  aboutTitleStart: string
  aboutTitleAccent: string
  aboutText: string
  aboutTextSecondary: string
  facts: FactItem[]
  stepsTitleStart: string
  stepsTitleAccent: string
  steps: StepItem[]
  reviewBadge: string
  reviewQuote: string
  reviewAuthor: string
  bookingKicker: string
  bookingTitleStart: string
  bookingTitleAccent: string
  bookingDescription: string
  email: string
  phone: string
  instagramUrl: string
  telegramUrl: string
  whatsappUrl: string
  facebookUrl: string
  footerLocation: string
}

const STORAGE_KEY = 'maria_portfolio_v1'
const BOOKINGS_KEY = 'maria_bookings_v1'
const ADMIN_TOKEN_KEY = 'maria_admin_token_v1'
const ADMIN_AUTHED_KEY = 'maria_admin_authed_v1'

export function getAdminToken(): string | null {
  try {
    return sessionStorage.getItem(ADMIN_TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAdminSession(token: string): void {
  try {
    sessionStorage.setItem(ADMIN_AUTHED_KEY, 'true')
    if (token) sessionStorage.setItem(ADMIN_TOKEN_KEY, token)
  } catch {
    // ignore
  }
}

export function isAdminSessionActive(): boolean {
  try {
    return sessionStorage.getItem(ADMIN_AUTHED_KEY) === 'true'
  } catch {
    return false
  }
}

export function clearAdminSession(): void {
  try {
    sessionStorage.removeItem(ADMIN_AUTHED_KEY)
    sessionStorage.removeItem(ADMIN_TOKEN_KEY)
  } catch {
    // ignore
  }
}

function getAuthHeaders(): Record<string, string> {
  const token = getAdminToken()
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export function sanitizeUrl(url: string | undefined): string {
  if (!url || typeof url !== 'string') return '#'
  const trimmed = url.trim()
  if (!trimmed) return '#'
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString()
    }
  } catch {
    // ignore invalid URL
  }
  return '#'
}

export function sanitizeImageSrc(url: string | undefined, fallback = ''): string {
  if (!url || typeof url !== 'string') return fallback
  const trimmed = url.trim()
  if (/^data:image\/(jpeg|jpg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed
  }
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === 'https:') {
      return parsed.toString()
    }
  } catch {
    // ignore invalid URL
  }
  return fallback
}

export const WORK_FRAME_COLORS = ['#ff477e', '#ff8c22', '#8d5cff', '#ffd93d']
export const SERVICE_CARD_COLORS = ['#ff8b73', '#f1d6ff', '#ffd93d']

export const DEFAULT_PORTFOLIO_DATA: PhotographerProfile = {
  name: 'Мариа',
  brandLogoMain: 'maria',
  brandLogoSub: 'photo',
  heroCity: 'ВАРШАВА',
  heroTravel: 'СНИМАЮ ПО ПОЛЬШЕ И ЕВРОПЕ',
  heroTitleStart: 'С тобой',
  heroTitleAccent: 'всё красиво!',
  heroDescription:
    'Снимаю живые портреты, пары и свадьбы в Варшаве без заученных поз. Помогу раскрепоститься с первой минуты и поймаю моменты, в которые захочется вернуться.',
  stickerNumber: '9',
  stickerLabel: 'ЛЕТ ЛОВЛЮ МОМЕНТЫ',
  portraitUrl:
    'https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=900&q=85',
  marqueeItems: ['ПОРТРЕТЫ', 'LOVE STORY', 'СВАДЬБЫ', 'FASHION'],
  worksTitleStart: 'Живые. Яркие.',
  worksTitleAccent: 'Ваши.',
  worksIntro: 'Каждая серия — как маленькое кино про вас настоящих.',
  works: [
    {
      id: 'work-1',
      title: 'Это любовь',
      category: 'LOVE STORY',
      year: '2026',
      description: 'Тёплая прогулка влюблённой пары на закате в центре Варшавы.',
      imageUrl:
        'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=900&q=85',
      frameColor: '#ff477e',
    },
    {
      id: 'work-2',
      title: 'Только ты',
      category: 'ПОРТРЕТ',
      year: '2026',
      description: 'Выразительный индивидуальный портрет в естественном свете.',
      imageUrl:
        'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=85',
      frameColor: '#ff8c22',
    },
    {
      id: 'work-3',
      title: 'Да!',
      category: 'СВАДЬБА',
      year: '2025',
      description: 'Искренний свадебный день: объятия, смех и живые эмоции двоих.',
      imageUrl:
        'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=85',
      frameColor: '#8d5cff',
    },
    {
      id: 'work-4',
      title: 'Bloom',
      category: 'FASHION',
      year: '2026',
      description: 'Смелая цветовая editorial-съемка для локального бренда.',
      imageUrl:
        'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=85',
      frameColor: '#ffd93d',
    },
  ],
  servicesTitleStart: 'Выбери свой',
  servicesTitleAccent: 'формат',
  services: [
    {
      id: 'srv-1',
      code: '01',
      title: 'Портрет',
      price: 'от 600 zł',
      description:
        '1,5 часа съемки в Варшаве, помощь с выбором студии и образа, 35 фото в авторской ретуши + все удачные кадры.',
      cardColor: '#ff8b73',
    },
    {
      id: 'srv-2',
      code: '02',
      title: 'Для двоих',
      price: 'от 850 zł',
      description:
        '2 часа прогулки или уютной домашней съемки без шаблонных поз. 50+ обработанных кадров.',
      cardColor: '#f1d6ff',
    },
    {
      id: 'srv-3',
      code: '03',
      title: 'Свадьба',
      price: 'от 2 500 zł',
      description:
        'Полное сопровождение дня, помощь с таймингом, анонс из 20 фото на следующий день и вся серия за 3 недели.',
      cardColor: '#ffd93d',
    },
  ],
  includedItems: [
    'Помощь с идеей и образом',
    'Готовые фото за 2–3 недели',
    'Закрытая онлайн-галерея',
  ],
  aboutPhotoMain:
    'https://images.unsplash.com/photo-1502823403499-6ccfcf4fb453?auto=format&fit=crop&w=900&q=80',
  aboutPhotoSecond:
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=600&q=80',
  aboutBadge: 'СНИМАЮ С ДУШОЙ',
  aboutKicker: 'Привет! Я Мариа',
  aboutTitleStart: 'Ловлю моменты,',
  aboutTitleAccent: 'где вы — это вы.',
  aboutText:
    'Я живу и снимаю в Варшаве. Люблю живой свет, ветер в волосах и искренний смех вместо «встаньте ровно и посмотрите в камеру». На моих съёмках мы просто гуляем, общаемся и слушаем музыку.',
  aboutTextSecondary:
    'Если не знаешь, что надеть и как встать — не переживай. Подберём образы, найдём красивую локацию в городе или уютную студию, и всё пройдёт легко.',
  facts: [
    { value: '350+', label: 'СЪЁМОК' },
    { value: '14', label: 'ГОРОДОВ' },
    { value: '9 ЛЕТ', label: 'ОПЫТА' },
  ],
  stepsTitleStart: 'От сообщения до',
  stepsTitleAccent: 'любимых фото',
  steps: [
    {
      number: '01',
      title: 'Пишешь мне',
      description: 'Выбираешь удобную дату и формат, рассказываешь о своем настроении и пожеланиях.',
    },
    {
      number: '02',
      title: 'Готовимся',
      description: 'Вместе подбираем локацию, студию и образы, я отправляю визуальные референсы.',
    },
    {
      number: '03',
      title: 'Снимаем!',
      description: 'Легко, с музыкой и подсказками по движению — без неловких пауз и заученных поз.',
    },
    {
      number: '04',
      title: 'Получаешь фото',
      description: 'Первые кадры уже через 2 дня, а вся готовая серия в красивой онлайн-галерее за 3 недели.',
    },
  ],
  reviewBadge: 'Love note',
  reviewQuote:
    '«Мы с мужем ужасно боялись камеры, а в итоге просмеялись всю прогулку по Старому городу. Мариа, фотографии пересматриваем каждый день!»',
  reviewAuthor: 'КАТЯ И МАРКИЯН · LOVE STORY В ВАРШАВЕ',
  bookingKicker: 'ГОТОВА?',
  bookingTitleStart: 'Давай сделаем',
  bookingTitleAccent: 'что-то красивое',
  bookingDescription:
    'Оставь заявку с желаемой датой и идеей — я отвечу в течение дня, подскажу свободные слоты и помогу всё организовать.',
  email: 'hello@maria.photo',
  phone: '+48 500 000 000',
  instagramUrl: 'https://instagram.com/',
  telegramUrl: 'https://t.me/',
  whatsappUrl: 'https://wa.me/',
  facebookUrl: 'https://facebook.com/',
  footerLocation: 'ВАРШАВА · ПОЛЬША',
}

function mergeProfile(parsed: Partial<PhotographerProfile>): PhotographerProfile {
  const rawWorks = Array.isArray(parsed.works) ? parsed.works : DEFAULT_PORTFOLIO_DATA.works
  return {
    ...DEFAULT_PORTFOLIO_DATA,
    ...parsed,
    portraitUrl: sanitizeImageSrc(parsed.portraitUrl, DEFAULT_PORTFOLIO_DATA.portraitUrl),
    aboutPhotoMain: sanitizeImageSrc(parsed.aboutPhotoMain, DEFAULT_PORTFOLIO_DATA.aboutPhotoMain),
    aboutPhotoSecond: sanitizeImageSrc(
      parsed.aboutPhotoSecond,
      DEFAULT_PORTFOLIO_DATA.aboutPhotoSecond
    ),
    instagramUrl: sanitizeUrl(parsed.instagramUrl ?? DEFAULT_PORTFOLIO_DATA.instagramUrl),
    telegramUrl: sanitizeUrl(parsed.telegramUrl ?? DEFAULT_PORTFOLIO_DATA.telegramUrl),
    whatsappUrl: sanitizeUrl(parsed.whatsappUrl ?? DEFAULT_PORTFOLIO_DATA.whatsappUrl),
    facebookUrl: sanitizeUrl(parsed.facebookUrl ?? DEFAULT_PORTFOLIO_DATA.facebookUrl),
    marqueeItems:
      Array.isArray(parsed.marqueeItems) && parsed.marqueeItems.length > 0
        ? parsed.marqueeItems
        : DEFAULT_PORTFOLIO_DATA.marqueeItems,
    works: rawWorks.map((w) => ({
      ...w,
      imageUrl: sanitizeImageSrc(w.imageUrl),
    })),
    services:
      Array.isArray(parsed.services) && parsed.services.length > 0
        ? parsed.services
        : DEFAULT_PORTFOLIO_DATA.services,
    includedItems:
      Array.isArray(parsed.includedItems) && parsed.includedItems.length > 0
        ? parsed.includedItems
        : DEFAULT_PORTFOLIO_DATA.includedItems,
    facts:
      Array.isArray(parsed.facts) && parsed.facts.length > 0
        ? parsed.facts
        : DEFAULT_PORTFOLIO_DATA.facts,
    steps:
      Array.isArray(parsed.steps) && parsed.steps.length > 0
        ? parsed.steps
        : DEFAULT_PORTFOLIO_DATA.steps,
  }
}

export function loadPortfolioData(): PhotographerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_PORTFOLIO_DATA
    return mergeProfile(JSON.parse(raw) as Partial<PhotographerProfile>)
  } catch {
    return DEFAULT_PORTFOLIO_DATA
  }
}

export async function syncPortfolioFromServer(): Promise<PhotographerProfile | null> {
  try {
    const res = await fetch('/api/portfolio', { credentials: 'same-origin' })
    if (!res.ok) return null
    const json = (await res.json()) as { data?: Partial<PhotographerProfile> | null }
    if (!json.data) return null
    const merged = mergeProfile(json.data)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
    return merged
  } catch {
    return null
  }
}

export async function savePortfolioData(data: PhotographerProfile): Promise<boolean> {
  const safe = mergeProfile(data)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(safe))
  try {
    const res = await fetch('/api/portfolio', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ data: safe }),
    })
    return res.ok
  } catch {
    return false
  }
}

export async function resetPortfolioData(): Promise<PhotographerProfile> {
  localStorage.removeItem(STORAGE_KEY)
  try {
    await fetch('/api/portfolio', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ data: DEFAULT_PORTFOLIO_DATA }),
    })
  } catch {
    // ignore
  }
  return DEFAULT_PORTFOLIO_DATA
}

export function loadBookingRequests(): BookingRequest[] {
  try {
    const raw = localStorage.getItem(BOOKINGS_KEY)
    return raw ? (JSON.parse(raw) as BookingRequest[]) : []
  } catch {
    return []
  }
}

export async function syncBookingsFromServer(): Promise<BookingRequest[] | null> {
  try {
    const res = await fetch('/api/bookings', {
      credentials: 'same-origin',
      headers: { ...getAuthHeaders() },
    })
    if (!res.ok) return null
    const json = (await res.json()) as { bookings?: BookingRequest[] }
    if (!Array.isArray(json.bookings)) return null
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(json.bookings))
    return json.bookings
  } catch {
    return null
  }
}

export async function addBookingRequest(
  req: Omit<BookingRequest, 'id' | 'createdAt'> & { website?: string }
): Promise<{ ok: boolean; error?: string }> {
  const created: BookingRequest = {
    name: req.name,
    contact: req.contact,
    format: req.format,
    date: req.date,
    message: req.message,
    id: `book-${Date.now()}`,
    createdAt: new Date().toLocaleString('ru-RU'),
  }

  try {
    const res = await fetch('/api/bookings', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...created, website: req.website || '' }),
    })
    if (res.status === 429 || res.status === 400) {
      const errJson = (await res.json().catch(() => ({}))) as { error?: string }
      return { ok: false, error: errJson.error || 'Не удалось отправить заявку' }
    }
  } catch {
    // Fallback to local storage when offline/dev without API
  }

  if (!req.website) {
    const existing = loadBookingRequests()
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify([created, ...existing]))
  }
  return { ok: true }
}

export async function deleteBookingRequest(id: string): Promise<BookingRequest[]> {
  const next = loadBookingRequests().filter((b) => b.id !== id)
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(next))
  try {
    await fetch(`/api/bookings?id=${encodeURIComponent(id)}`, {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { ...getAuthHeaders() },
    })
  } catch {
    // ignore
  }
  return next
}

export function compressImageFile(file: File, maxWidth = 1200, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Не удалось прочитать файл'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Не удалось загрузить изображение'))
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1
        const width = Math.round(img.width * scale)
        const height = Math.round(img.height * scale)

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(reader.result as string)
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })
}
