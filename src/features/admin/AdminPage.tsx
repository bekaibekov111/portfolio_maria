import React, { useEffect, useState } from 'react'
import {
  BookingRequest,
  clearAdminSession,
  compressImageFile,
  deleteBookingRequest,
  isAdminSessionActive,
  loadBookingRequests,
  PhotographerProfile,
  PhotoWork,
  resetPortfolioData,
  savePortfolioData,
  ServiceItem,
  setAdminSession,
  syncBookingsFromServer,
  WORK_FRAME_COLORS,
} from '../../data/portfolioStore'

interface AdminPageProps {
  data: PhotographerProfile
  onSave: (updated: PhotographerProfile) => void
  onBackToSite: () => void
}

type AdminTab = 'bookings' | 'profile' | 'works' | 'services'

export default function AdminPage({ data, onSave, onBackToSite }: AdminPageProps) {
  const [authed, setAuthed] = useState<boolean>(() => isAdminSessionActive())
  const [loginInput, setLoginInput] = useState('')
  const [passwordInput, setPasswordInput] = useState('')
  const [authError, setAuthError] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(false)

  const [activeTab, setActiveTab] = useState<AdminTab>('bookings')
  const [form, setForm] = useState<PhotographerProfile>(data)
  const [bookings, setBookings] = useState<BookingRequest[]>(() => loadBookingRequests())
  const [savedNotice, setSavedNotice] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [uploadingField, setUploadingField] = useState<string | null>(null)

  const [newWorkTitle, setNewWorkTitle] = useState('')
  const [newWorkCategory, setNewWorkCategory] = useState('ПОРТРЕТ')
  const [newWorkDescription, setNewWorkDescription] = useState('')
  const [newWorkColor, setNewWorkColor] = useState(WORK_FRAME_COLORS[0])
  const [newWorkImage, setNewWorkImage] = useState('')

  const [marqueeInput, setMarqueeInput] = useState(data.marqueeItems.join(', '))
  const [includedInput, setIncludedInput] = useState(data.includedItems.join(', '))

  useEffect(() => {
    if (!authed) return
    syncBookingsFromServer().then((remote) => {
      if (remote) setBookings(remote)
    })
  }, [authed])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    setAuthLoading(true)

    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login: loginInput, password: passwordInput }),
      })

      const body = (await res.json().catch(() => ({}))) as {
        ok?: boolean
        token?: string
        error?: string
      }

      if (res.ok && body.ok) {
        setAdminSession(body.token || '')
        setAuthed(true)
        setPasswordInput('')
      } else {
        setAuthError(body.error || 'Неверный логин или пароль')
      }
    } catch {
      setAuthError('Сервер авторизации недоступен. Попробуйте позже.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleLogout = async () => {
    clearAdminSession()
    setAuthed(false)
    setPasswordInput('')
    try {
      await fetch('/api/auth', { method: 'DELETE', credentials: 'same-origin' })
    } catch {
      // ignore
    }
  }

  const showNotice = (msg: string) => {
    setSavedNotice(msg)
    setTimeout(() => setSavedNotice(null), 4000)
  }

  const handleSaveAll = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const updated: PhotographerProfile = {
      ...form,
      marqueeItems: marqueeInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      includedItems: includedInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    }
    try {
      const synced = await savePortfolioData(updated)
      onSave(updated)
      showNotice(
        synced
          ? 'Сохранено! Новые данные сразу появились на сайте.'
          : 'Сохранено локально! Данные обновлены на сайте.'
      )
    } catch {
      showNotice('Ошибка сохранения: загружено слишком много тяжелых фото.')
    } finally {
      setSaving(false)
    }
  }

  const handlePhotoUpload = async (
    field: 'portraitUrl' | 'aboutPhotoMain' | 'aboutPhotoSecond',
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingField(field)
    try {
      const compressed = await compressImageFile(file, 1000, 0.84)
      setForm((prev) => ({ ...prev, [field]: compressed }))
    } catch {
      showNotice('Не удалось загрузить фотографию.')
    } finally {
      setUploadingField(null)
    }
  }

  const handleNewWorkImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingField('newWork')
    try {
      const compressed = await compressImageFile(file, 1100, 0.82)
      setNewWorkImage(compressed)
    } catch {
      showNotice('Не удалось обработать фото работы.')
    } finally {
      setUploadingField(null)
    }
  }

  const handleAddWork = async () => {
    if (!newWorkImage) {
      showNotice('Сначала выбери фотографию для загрузки.')
      return
    }
    const work: PhotoWork = {
      id: `work-${Date.now()}`,
      title: newWorkTitle.trim() || 'Новая серия',
      category: newWorkCategory.trim().toUpperCase() || 'ПОРТРЕТ',
      year: String(new Date().getFullYear()),
      description: newWorkDescription.trim() || 'Живые кадры в авторской обработке.',
      imageUrl: newWorkImage,
      frameColor: newWorkColor,
    }
    const nextForm = { ...form, works: [work, ...form.works] }
    setForm(nextForm)
    await savePortfolioData(nextForm)
    onSave(nextForm)
    setNewWorkTitle('')
    setNewWorkDescription('')
    setNewWorkImage('')
    showNotice('Фотография добавлена на сайт!')
  }

  const handleDeleteWork = async (id: string) => {
    const nextForm = { ...form, works: form.works.filter((w) => w.id !== id) }
    setForm(nextForm)
    await savePortfolioData(nextForm)
    onSave(nextForm)
    showNotice('Работа удалена.')
  }

  const handleServiceChange = (id: string, field: keyof ServiceItem, value: string) => {
    setForm((prev) => ({
      ...prev,
      services: prev.services.map((s) => (s.id === id ? { ...s, [field]: value } : s)),
    }))
  }

  const handleFactChange = (index: number, field: 'value' | 'label', val: string) => {
    setForm((prev) => ({
      ...prev,
      facts: prev.facts.map((f, i) => (i === index ? { ...f, [field]: val } : f)),
    }))
  }

  const handleDeleteBooking = async (id: string) => {
    const next = await deleteBookingRequest(id)
    setBookings(next)
  }

  const handleReset = async () => {
    const def = await resetPortfolioData()
    setForm(def)
    setMarqueeInput(def.marqueeItems.join(', '))
    setIncludedInput(def.includedItems.join(', '))
    onSave(def)
    showNotice('Сброшено к демо-версии.')
  }

  // ЭКРАН ВХОДА (LOGIN + PASSWORD)
  if (!authed) {
    return (
      <div className="min-h-screen bg-[#ffdbe9] text-[#321331] flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-[#fff9ed] border-2 border-[#321331] rounded-[30px] p-8 shadow-[10px_10px_0_#ffd93d]">
          <div className="flex items-center justify-between mb-6">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#ff477e] text-white text-[10px] font-extrabold uppercase tracking-widest">
              Admin Login
            </span>
            <button
              type="button"
              onClick={onBackToSite}
              className="text-xs font-extrabold uppercase tracking-wider text-[#321331]/70 hover:text-[#ff477e] bg-transparent border-none cursor-pointer"
            >
              ← На сайт
            </button>
          </div>

          <h1 className="bright-display text-3xl mb-2">Привет, Мариа!</h1>
          <p className="text-sm text-[#665265] mb-6">
            Введи логин и пароль, чтобы редактировать портфолио и смотреть заявки.
          </p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                Логин
              </label>
              <input
                type="text"
                required
                value={loginInput}
                onChange={(e) => setLoginInput(e.target.value)}
                placeholder="maria"
                className="w-full px-4 py-3 rounded-xl bg-white border-2 border-[#321331]/20 text-sm outline-none focus:border-[#ff477e]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-extrabold uppercase tracking-wider mb-1.5">
                Пароль
              </label>
              <input
                type="password"
                required
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-white border-2 border-[#321331]/20 text-sm outline-none focus:border-[#ff477e]"
              />
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-100 border border-rose-300 text-rose-700 text-xs font-bold">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 rounded-full bg-[#321331] text-[#fff9ed] text-xs font-extrabold uppercase tracking-widest hover:bg-[#ff477e] transition cursor-pointer border-none"
            >
              {authLoading ? 'Проверка...' : 'Войти в панель →'}
            </button>
          </form>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#fff9ed] text-[#321331] py-8 px-4 sm:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b-2 border-[#321331]">
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-[#ff477e] text-white text-[10px] font-extrabold uppercase tracking-widest mb-2">
              Панель управления · {data.brandLogoMain} {data.brandLogoSub}
            </span>
            <h1 className="bright-display text-2xl sm:text-4xl">Настройка портфолио</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 rounded-full border-2 border-[#321331]/25 text-xs font-extrabold uppercase tracking-wider hover:border-[#321331] transition cursor-pointer bg-transparent"
            >
              Сбросить демо
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2.5 rounded-full border-2 border-[#ff477e]/40 text-[#ff477e] text-xs font-extrabold uppercase tracking-wider hover:bg-[#ff477e] hover:text-white transition cursor-pointer bg-transparent"
            >
              Выйти
            </button>
            <button
              type="button"
              onClick={onBackToSite}
              className="px-6 py-2.5 rounded-full bg-[#321331] text-[#fff9ed] text-xs font-extrabold uppercase tracking-wider hover:bg-[#ff477e] transition cursor-pointer border-none"
            >
              Открыть сайт →
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mt-6">
          {[
            { id: 'bookings' as AdminTab, label: `Заявки (${bookings.length})` },
            { id: 'profile' as AdminTab, label: 'Профиль и соцсети' },
            { id: 'works' as AdminTab, label: `Работы (${form.works.length})` },
            { id: 'services' as AdminTab, label: 'Цены, Обо мне и Отзыв' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider transition cursor-pointer border-2 ${
                activeTab === tab.id
                  ? 'bg-[#321331] border-[#321331] text-[#fff9ed]'
                  : 'bg-white border-[#321331]/20 text-[#321331] hover:border-[#ff477e]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {savedNotice && (
          <div className="mt-5 p-4 rounded-2xl bg-[#ffd93d] border-2 border-[#321331] text-[#321331] text-sm font-bold shadow-[4px_4px_0_#321331]">
            {savedNotice}
          </div>
        )}

        {/* Входящие заявки */}
        {activeTab === 'bookings' && (
          <section className="mt-6 p-6 rounded-[26px] bg-[#ffdbe9] border-2 border-[#321331]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="bright-display text-xl">Заявки на съёмку ({bookings.length})</h2>
              <span className="text-xs font-bold uppercase tracking-wider text-[#ff477e]">
                Из формы букинга
              </span>
            </div>
            {bookings.length === 0 ? (
              <p className="text-sm text-[#665265] m-0">
                Пока новых заявок нет. Когда клиент заполнит форму на сайте, заявка сразу появится здесь.
              </p>
            ) : (
              <div className="space-y-3 mt-4">
                {bookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-4 rounded-2xl bg-[#fff9ed] border border-[#321331]/20 flex flex-wrap items-start justify-between gap-3"
                  >
                    <div>
                      <div className="font-bold text-sm">
                        {b.name} · <span className="text-[#ff477e]">{b.contact}</span>
                      </div>
                      <div className="text-xs text-[#665265] mt-1">
                        Формат: <b>{b.format}</b> · Желаемая дата: <b>{b.date}</b> · {b.createdAt}
                      </div>
                      {b.message && <p className="text-sm mt-2 mb-0 text-[#321331]">{b.message}</p>}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteBooking(b.id)}
                      className="text-xs font-bold text-[#ff477e] hover:underline cursor-pointer bg-transparent border-none"
                    >
                      Удалить
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <form onSubmit={handleSaveAll} className="mt-6 space-y-8">
          {/* Вкладка Профиль и соцсети */}
          {activeTab === 'profile' && (
            <>
              <section className="p-6 rounded-[26px] bg-white border-2 border-[#321331] shadow-[6px_6px_0_#ffd93d] space-y-5">
                <h2 className="bright-display text-xl">1. Кто ты? (Первый экран и шапка)</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Как тебя зовут?
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                        Логотип (слово)
                      </label>
                      <input
                        type="text"
                        value={form.brandLogoMain}
                        onChange={(e) => setForm({ ...form, brandLogoMain: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                        Подпись лого
                      </label>
                      <input
                        type="text"
                        value={form.brandLogoSub}
                        onChange={(e) => setForm({ ...form, brandLogoSub: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Город
                    </label>
                    <input
                      type="text"
                      value={form.heroCity}
                      onChange={(e) => setForm({ ...form, heroCity: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Текст рядом с городом
                    </label>
                    <input
                      type="text"
                      value={form.heroTravel}
                      onChange={(e) => setForm({ ...form, heroTravel: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Заголовок (1-я строка)
                    </label>
                    <input
                      type="text"
                      value={form.heroTitleStart}
                      onChange={(e) => setForm({ ...form, heroTitleStart: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Заголовок (розовый акцент)
                    </label>
                    <input
                      type="text"
                      value={form.heroTitleAccent}
                      onChange={(e) => setForm({ ...form, heroTitleAccent: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Цифра на желтом стикере
                    </label>
                    <input
                      type="text"
                      value={form.stickerNumber}
                      onChange={(e) => setForm({ ...form, stickerNumber: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Текст на желтом стикере
                    </label>
                    <input
                      type="text"
                      value={form.stickerLabel}
                      onChange={(e) => setForm({ ...form, stickerLabel: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                    Краткое описание под заголовком
                  </label>
                  <textarea
                    rows={3}
                    value={form.heroDescription}
                    onChange={(e) => setForm({ ...form, heroDescription: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                    Твоё главное фото (на первом экране)
                  </label>
                  <div className="flex flex-wrap items-center gap-4">
                    <img
                      src={form.portraitUrl}
                      alt="Портрет"
                      className="w-20 h-24 object-cover rounded-2xl border-2 border-[#ff477e]"
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handlePhotoUpload('portraitUrl', e)}
                      className="text-xs file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#ff477e] file:text-white file:font-bold cursor-pointer"
                    />
                    {uploadingField === 'portraitUrl' && (
                      <span className="text-xs font-bold text-[#ff477e]">Загрузка...</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                    Жанры в бегущей строке (через запятую)
                  </label>
                  <input
                    type="text"
                    value={marqueeInput}
                    onChange={(e) => setMarqueeInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                  />
                </div>
              </section>

              <section className="p-6 rounded-[26px] bg-white border-2 border-[#321331] shadow-[6px_6px_0_#ff477e] space-y-4">
                <h2 className="bright-display text-xl">2. Ссылки на соцсети и контакт</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Instagram
                    </label>
                    <input
                      type="url"
                      value={form.instagramUrl}
                      onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
                      placeholder="https://instagram.com/..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Telegram
                    </label>
                    <input
                      type="url"
                      value={form.telegramUrl}
                      onChange={(e) => setForm({ ...form, telegramUrl: e.target.value })}
                      placeholder="https://t.me/..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      WhatsApp
                    </label>
                    <input
                      type="url"
                      value={form.whatsappUrl}
                      onChange={(e) => setForm({ ...form, whatsappUrl: e.target.value })}
                      placeholder="https://wa.me/48..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Facebook
                    </label>
                    <input
                      type="url"
                      value={form.facebookUrl}
                      onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
                      placeholder="https://facebook.com/..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Рабочий Email
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Рабочий телефон
                    </label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none focus:border-[#ff477e]"
                    />
                  </div>
                </div>
              </section>
            </>
          )}

          {/* Вкладка Работы */}
          {activeTab === 'works' && (
            <section className="p-6 rounded-[26px] bg-white border-2 border-[#321331] shadow-[6px_6px_0_#8d5cff] space-y-5">
              <div>
                <h2 className="bright-display text-xl">Загрузка твоих работ</h2>
                <p className="text-xs text-[#665265] mt-1">
                  Выбери фото, задай название, категорию и цвет арочной рамки.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#fff9ed] border border-[#321331]/20 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase mb-1">
                      Название серии
                    </label>
                    <input
                      type="text"
                      value={newWorkTitle}
                      onChange={(e) => setNewWorkTitle(e.target.value)}
                      placeholder="Например: Это любовь"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#321331]/20 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase mb-1">
                      Категория
                    </label>
                    <input
                      type="text"
                      value={newWorkCategory}
                      onChange={(e) => setNewWorkCategory(e.target.value)}
                      placeholder="ПОРТРЕТ / LOVE STORY / СВАДЬБА"
                      className="w-full px-3 py-2 rounded-xl bg-white border border-[#321331]/20 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-extrabold uppercase mb-1">
                      Цвет рамки
                    </label>
                    <div className="flex items-center gap-2 pt-1">
                      {WORK_FRAME_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setNewWorkColor(c)}
                          style={{ background: c }}
                          className={`w-7 h-7 rounded-full cursor-pointer border-2 ${
                            newWorkColor === c ? 'border-[#321331] scale-110' : 'border-transparent'
                          }`}
                          aria-label={`Цвет ${c}`}
                        />
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold uppercase mb-1">
                    Описание кадра
                  </label>
                  <input
                    type="text"
                    value={newWorkDescription}
                    onChange={(e) => setNewWorkDescription(e.target.value)}
                    placeholder="Короткая история этой съемки..."
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[#321331]/20 text-sm outline-none"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleNewWorkImage}
                      className="text-xs file:mr-3 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-[#8d5cff] file:text-white file:font-bold cursor-pointer"
                    />
                    {uploadingField === 'newWork' && (
                      <span className="text-xs font-bold text-[#8d5cff]">Сжатие...</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={handleAddWork}
                    className="px-5 py-2.5 rounded-full bg-[#321331] text-[#fff9ed] text-xs font-extrabold uppercase tracking-wider hover:bg-[#ff477e] transition cursor-pointer border-none"
                  >
                    + Добавить в галерею
                  </button>
                </div>

                {newWorkImage && (
                  <img
                    src={newWorkImage}
                    alt="Превью"
                    className="w-28 h-36 object-cover rounded-t-full rounded-b-xl border-4"
                    style={{ borderColor: newWorkColor }}
                  />
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {form.works.map((w) => (
                  <div
                    key={w.id}
                    className="rounded-2xl overflow-hidden bg-[#fff9ed] border-2 border-[#321331]/15 flex flex-col"
                  >
                    <div className="p-2 pb-0" style={{ background: w.frameColor || '#ff477e' }}>
                      <img
                        src={w.imageUrl}
                        alt={w.title}
                        className="w-full h-36 object-cover rounded-t-[80px]"
                      />
                    </div>
                    <div className="p-3 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] font-extrabold uppercase text-[#ff477e]">
                          {w.category}
                        </div>
                        <div className="text-sm font-bold mt-0.5">{w.title}</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteWork(w.id)}
                        className="mt-2 text-left text-xs font-bold text-rose-600 hover:underline cursor-pointer bg-transparent border-none p-0"
                      >
                        Удалить
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Вкладка Цены и Обо мне */}
          {activeTab === 'services' && (
            <>
              <section className="p-6 rounded-[26px] bg-white border-2 border-[#321331] space-y-4">
                <h2 className="bright-display text-xl">Съёмки и цены (zł)</h2>
                <div className="space-y-3">
                  {form.services.map((srv) => (
                    <div
                      key={srv.id}
                      className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-[#fff9ed] border border-[#321331]/15"
                    >
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) => handleServiceChange(srv.id, 'title', e.target.value)}
                        placeholder="Название формата"
                        className="px-3 py-2 rounded-xl bg-white border border-[#321331]/20 text-sm outline-none"
                      />
                      <input
                        type="text"
                        value={srv.price}
                        onChange={(e) => handleServiceChange(srv.id, 'price', e.target.value)}
                        placeholder="Цена"
                        className="px-3 py-2 rounded-xl bg-white border border-[#321331]/20 text-sm outline-none"
                      />
                      <input
                        type="text"
                        value={srv.description}
                        onChange={(e) => handleServiceChange(srv.id, 'description', e.target.value)}
                        placeholder="Что входит"
                        className="px-3 py-2 rounded-xl bg-white border border-[#321331]/20 text-sm outline-none"
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                    Что включено в каждую съёмку (через запятую)
                  </label>
                  <input
                    type="text"
                    value={includedInput}
                    onChange={(e) => setIncludedInput(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none"
                  />
                </div>
              </section>

              <section className="p-6 rounded-[26px] bg-white border-2 border-[#321331] space-y-5">
                <h2 className="bright-display text-xl">Блок «Обо мне» и отзыв</h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Большое фото в арке («Обо мне»)
                    </label>
                    <div className="flex items-center gap-3">
                      <img
                        src={form.aboutPhotoMain}
                        alt="Обо мне 1"
                        className="w-16 h-20 object-cover rounded-xl border-2 border-[#ff477e]"
                      />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload('aboutPhotoMain', e)}
                        className="text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-[#ff477e] file:text-white cursor-pointer"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Второе фото (в желтой рамке)
                    </label>
                    <div className="flex items-center gap-3">
                      <img
                        src={form.aboutPhotoSecond}
                        alt="Обо мне 2"
                        className="w-16 h-20 object-cover rounded-xl border-2 border-[#ffd93d]"
                      />
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload('aboutPhotoSecond', e)}
                        className="text-xs file:mr-2 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-[#ffd93d] file:text-[#321331] font-bold cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                    Текст «Обо мне» (абзац 1)
                  </label>
                  <textarea
                    rows={3}
                    value={form.aboutText}
                    onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                    Текст «Обо мне» (абзац 2)
                  </label>
                  <textarea
                    rows={2}
                    value={form.aboutTextSecondary}
                    onChange={(e) => setForm({ ...form, aboutTextSecondary: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {form.facts.map((fact, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[#fff9ed] border border-[#321331]/15 space-y-2"
                    >
                      <input
                        type="text"
                        value={fact.value}
                        onChange={(e) => handleFactChange(idx, 'value', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#321331]/20 text-sm font-bold outline-none"
                      />
                      <input
                        type="text"
                        value={fact.label}
                        onChange={(e) => handleFactChange(idx, 'label', e.target.value)}
                        className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-[#321331]/20 text-xs uppercase outline-none"
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Цитата отзыва («Love note»)
                    </label>
                    <input
                      type="text"
                      value={form.reviewQuote}
                      onChange={(e) => setForm({ ...form, reviewQuote: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-extrabold uppercase tracking-wider mb-1.5">
                      Автор отзыва
                    </label>
                    <input
                      type="text"
                      value={form.reviewAuthor}
                      onChange={(e) => setForm({ ...form, reviewAuthor: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#fff9ed] border border-[#321331]/25 text-sm outline-none"
                    />
                  </div>
                </div>
              </section>
            </>
          )}

          {activeTab !== 'bookings' && (
            <div className="flex flex-wrap items-center justify-end gap-4 pb-12">
              <button
                type="button"
                onClick={onBackToSite}
                className="px-6 py-3.5 rounded-full border-2 border-[#321331] text-xs font-extrabold uppercase tracking-wider bg-transparent cursor-pointer"
              >
                Перейти на сайт
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-8 py-4 rounded-full bg-[#ff477e] text-white text-xs font-extrabold uppercase tracking-widest shadow-[5px_5px_0_#321331] hover:translate-y-[-2px] transition cursor-pointer border-2 border-[#321331]"
              >
                {saving ? 'Сохранение...' : 'Сохранить все изменения'}
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  )
}
