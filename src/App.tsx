import React, { useEffect, useState, FormEvent } from 'react'
import AdminPage from './features/admin/AdminPage'
import {
  addBookingRequest,
  loadPortfolioData,
  PhotographerProfile,
  PhotoWork,
  SERVICE_CARD_COLORS,
  syncPortfolioFromServer,
  WORK_FRAME_COLORS,
} from './data/portfolioStore'
import { Lang, UI_TEXT } from './data/i18n'

const InstagramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
)

const TelegramIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M22 2L11 13" />
    <path d="M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>
)

const WhatsAppIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
  </svg>
)

const FacebookIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
)

export default function App() {
  const [data, setData] = useState<PhotographerProfile>(() => loadPortfolioData())
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('portfolio_lang')
    return saved === 'pl' ? 'pl' : 'ru'
  })
  const [isAdmin, setIsAdmin] = useState<boolean>(() => {
    return window.location.pathname === '/admin' || window.location.hash === '#admin'
  })
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [selectedWork, setSelectedWork] = useState<PhotoWork | null>(null)
  const [activeCategory, setActiveCategory] = useState<string>('ALL')

  const [bookingName, setBookingName] = useState('')
  const [bookingContact, setBookingContact] = useState('')
  const [bookingFormat, setBookingFormat] = useState('')
  const [bookingDate, setBookingDate] = useState('')
  const [bookingMessage, setBookingMessage] = useState('')
  const [bookingWebsite, setBookingWebsite] = useState('')
  const [bookingSuccess, setBookingSuccess] = useState(false)
  const [bookingError, setBookingError] = useState<string | null>(null)

  const t = UI_TEXT[lang]

  const switchLang = (next: Lang) => {
    setLang(next)
    localStorage.setItem('portfolio_lang', next)
  }

  useEffect(() => {
    document.title = `${data.name} — ${data.brandLogoMain} ${data.brandLogoSub}`
  }, [data.name, data.brandLogoMain, data.brandLogoSub])

  useEffect(() => {
    syncPortfolioFromServer().then((remote) => {
      if (remote) setData(remote)
    })
  }, [])

  useEffect(() => {
    const syncRoute = () => {
      setIsAdmin(window.location.pathname === '/admin' || window.location.hash === '#admin')
      setData(loadPortfolioData())
    }
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)
    return () => {
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
    }
  }, [])

  const openAdmin = () => {
    window.location.hash = '#admin'
    setIsAdmin(true)
    setDrawerOpen(false)
    window.scrollTo(0, 0)
  }

  const closeAdmin = () => {
    if (window.location.pathname === '/admin') {
      window.history.pushState({}, '', '/')
    } else {
      window.location.hash = ''
    }
    setData(loadPortfolioData())
    setIsAdmin(false)
    window.scrollTo(0, 0)
  }

  if (isAdmin) {
    return (
      <AdminPage
        data={data}
        onSave={(updated) => setData(updated)}
        onBackToSite={closeAdmin}
      />
    )
  }

  const categories = ['ALL', ...Array.from(new Set(data.works.map((w) => w.category)))]
  const filteredWorks =
    activeCategory === 'ALL' ? data.works : data.works.filter((w) => w.category === activeCategory)

  const handleSelectFormatAndBook = (formatTitle: string) => {
    setBookingFormat(formatTitle)
    const el = document.getElementById('bright-booking')
    el?.scrollIntoView({ behavior: 'smooth' })
  }

  const handleBookingSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setBookingError(null)
    const result = await addBookingRequest({
      name: bookingName.trim(),
      contact: bookingContact.trim(),
      format: bookingFormat || 'Не выбран',
      date: bookingDate.trim() || 'По договоренности',
      message: bookingMessage.trim(),
      website: bookingWebsite,
    })
    if (!result.ok) {
      setBookingError(result.error || 'Ошибка отправки')
      return
    }
    setBookingSuccess(true)
    setBookingName('')
    setBookingContact('')
    setBookingFormat('')
    setBookingDate('')
    setBookingMessage('')
    setBookingWebsite('')
    setTimeout(() => setBookingSuccess(false), 6000)
  }

  const socialLinks = [
    { name: 'Instagram', url: data.instagramUrl, icon: <InstagramIcon /> },
    { name: 'Telegram', url: data.telegramUrl, icon: <TelegramIcon /> },
    { name: 'WhatsApp', url: data.whatsappUrl, icon: <WhatsAppIcon /> },
    { name: 'Facebook', url: data.facebookUrl, icon: <FacebookIcon /> },
  ]

  // В режиме PL используем польскую локализацию для текстов, в RU — данные из профиля (или дефолт RU)
  const heroCity = lang === 'pl' ? t.heroCity : data.heroCity
  const heroTravel = lang === 'pl' ? t.heroTravel : data.heroTravel
  const heroTitleStart = lang === 'pl' ? t.heroTitleStart : data.heroTitleStart
  const heroTitleAccent = lang === 'pl' ? t.heroTitleAccent : data.heroTitleAccent
  const heroDescription = lang === 'pl' ? t.heroDescription : data.heroDescription
  const stickerLabel = lang === 'pl' ? t.stickerLabel : data.stickerLabel
  const marqueeItems = lang === 'pl' ? t.marqueeItems : data.marqueeItems
  const servicesList =
    lang === 'pl'
      ? data.services.map((s, idx) => ({
          ...s,
          title: t.servicesDefault[idx]?.title || s.title,
          price: t.servicesDefault[idx]?.price || s.price,
          description: t.servicesDefault[idx]?.description || s.description,
        }))
      : data.services
  const includedItems = lang === 'pl' ? t.includedItems : data.includedItems
  const aboutBadge = lang === 'pl' ? t.aboutBadge : data.aboutBadge
  const aboutTitleStart = lang === 'pl' ? t.aboutTitleStart : data.aboutTitleStart
  const aboutTitleAccent = lang === 'pl' ? t.aboutTitleAccent : data.aboutTitleAccent
  const aboutText = lang === 'pl' ? t.aboutText : data.aboutText
  const aboutTextSecondary = lang === 'pl' ? t.aboutTextSecondary : data.aboutTextSecondary
  const facts = lang === 'pl' ? t.facts : data.facts
  const steps = lang === 'pl' ? t.steps : data.steps
  const reviewQuote = lang === 'pl' ? t.reviewQuote : data.reviewQuote
  const reviewAuthor = lang === 'pl' ? t.reviewAuthor : data.reviewAuthor
  const footerLocation = lang === 'pl' ? t.footerLocation : data.footerLocation

  return (
    <div className="bright-site">
      {/* HEADER */}
      <header className="bright-header">
        <a className="bright-logo" href="#bright-top">
          {data.brandLogoMain}
          <span>{data.brandLogoSub}</span>
        </a>

        <nav className="bright-nav" aria-label="Навигация">
          <a href="#bright-works">{t.navWorks}</a>
          <a href="#bright-services">{t.navServices}</a>
          <a href="#bright-about">{t.navAbout}</a>
        </nav>

        <div className="bright-header-actions">
          <div className="bright-lang-switch" role="group" aria-label="Выбор языка">
            <button
              type="button"
              onClick={() => switchLang('ru')}
              className={`bright-lang-btn ${lang === 'ru' ? 'active' : ''}`}
            >
              RU
            </button>
            <button
              type="button"
              onClick={() => switchLang('pl')}
              className={`bright-lang-btn ${lang === 'pl' ? 'active' : ''}`}
            >
              PL
            </button>
          </div>

          <a className="bright-header-cta" href="#bright-booking">
            <span>{t.ctaBook}</span>
            <span>→</span>
          </a>

          <button
            type="button"
            className="bright-burger"
            aria-label="Открыть меню"
            onClick={() => setDrawerOpen(true)}
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      {/* MOBILE DRAWER */}
      {drawerOpen && (
        <div className="bright-drawer">
          <div className="flex items-center justify-between">
            <span className="bright-logo">
              {data.brandLogoMain}
              <span>{data.brandLogoSub}</span>
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="w-11 h-11 rounded-full bg-[#321331] text-[#fff9ed] text-lg font-bold flex items-center justify-center"
              aria-label={t.close}
            >
              ✕
            </button>
          </div>

          <nav className="flex flex-col gap-6 text-3xl bright-display">
            <a href="#bright-works" onClick={() => setDrawerOpen(false)}>
              {t.navWorks}
            </a>
            <a href="#bright-services" onClick={() => setDrawerOpen(false)}>
              {t.navServices}
            </a>
            <a href="#bright-about" onClick={() => setDrawerOpen(false)}>
              {t.navAbout}
            </a>
            <a href="#bright-booking" onClick={() => setDrawerOpen(false)}>
              {t.ctaBook}
            </a>
          </nav>

          <div className="space-y-4">
            <div className="bright-social-row">
              {socialLinks.map((soc) => (
                <a
                  key={soc.name}
                  href={soc.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bright-social-icon"
                  aria-label={soc.name}
                >
                  {soc.icon}
                </a>
              ))}
            </div>
            <div className="flex items-center justify-between text-xs font-bold uppercase tracking-widest">
              <span>{footerLocation}</span>
              <button type="button" onClick={openAdmin} className="underline">
                {t.adminBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* HERO */}
      <section className="bright-hero" id="bright-top">
        <div className="bright-hero-circle" aria-hidden="true" />
        <span className="bright-spark bright-spark-1" aria-hidden="true">
          ✦
        </span>
        <span className="bright-spark bright-spark-2" aria-hidden="true">
          ✦
        </span>

        <div className="bright-hero-copy">
          <div className="bright-kicker-row">
            <span className="bright-pill-tag">{heroCity}</span>
            <span className="bright-kicker-text">{heroTravel}</span>
          </div>

          <h1>
            {heroTitleStart}
            <br />
            <em>{heroTitleAccent}</em>
          </h1>

          <p>{heroDescription}</p>

          <div className="bright-hero-cta-row">
            <a className="bright-btn-primary" href="#bright-services">
              <span>{t.ctaChooseShoot}</span>
              <span>→</span>
            </a>
            <a
              className="bright-btn-round"
              href="#bright-works"
              aria-label={t.navWorks}
            >
              ↓
            </a>
          </div>

          <div className="bright-social-row mt-8">
            {socialLinks.map((soc) => (
              <a
                key={soc.name}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bright-social-icon"
                title={soc.name}
                aria-label={soc.name}
              >
                {soc.icon}
              </a>
            ))}
          </div>
        </div>

        <div className="bright-scroll-hint">{t.scrollDown}</div>

        <div className="bright-hero-visual">
          <div className="bright-hero-image-wrap">
            <img src={data.portraitUrl} alt={data.name} />
          </div>
          <div className="bright-sticker">
            <strong>{data.stickerNumber}</strong>
            <span>{stickerLabel}</span>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="bright-marquee" aria-hidden="true">
        <div className="bright-marquee-track">
          {[0, 1].map((dup) => (
            <div className="bright-marquee-group" key={dup}>
              {marqueeItems.map((item) => (
                <React.Fragment key={`${dup}-${item}`}>
                  <span>{item}</span>
                  <span className="bright-marquee-star">✦</span>
                </React.Fragment>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* 01 WORKS */}
      <section className="bright-works" id="bright-works">
        <div className="bright-works-head">
          <div>
            <div className="bright-section-num">{t.worksSection}</div>
            <h2 className="bright-h2">
              {t.worksTitleStart}{' '}
              <i style={{ color: 'var(--pink)' }}>{t.worksTitleAccent}</i>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#665265] m-0">
            {t.worksIntro}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5 mb-12">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-2.5 rounded-full text-[11px] font-extrabold uppercase tracking-wider transition cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#321331] text-[#fff9ed]'
                  : 'bg-transparent border border-[#321331]/25 text-[#321331] hover:border-[#ff477e] hover:text-[#ff477e]'
              }`}
            >
              {cat === 'ALL' ? t.filterAll : cat}
            </button>
          ))}
        </div>

        <div className="bright-works-grid">
          {filteredWorks.map((work, index) => {
            const frameColor =
              work.frameColor || WORK_FRAME_COLORS[index % WORK_FRAME_COLORS.length]
            return (
              <article
                key={work.id}
                onClick={() => setSelectedWork(work)}
                className={`bright-work-card ${index % 2 === 1 ? 'staggered' : ''}`}
              >
                <div
                  className="bright-work-frame"
                  style={{ background: frameColor }}
                >
                  <div className="bright-work-frame-inner">
                    <img src={work.imageUrl} alt={work.title} />
                  </div>
                  <span className="bright-work-arrow" aria-hidden="true">
                    ↗
                  </span>
                </div>
                <div className="bright-work-meta">
                  <h3>
                    {String(index + 1).padStart(2, '0')} {work.title}
                  </h3>
                  <span className="bright-work-cat">{work.category}</span>
                </div>
              </article>
            )
          })}
        </div>

        <div className="mt-20 flex justify-center">
          <a className="bright-btn-outline" href="#bright-booking">
            <span>{t.wantMyStory}</span>
            <span>→</span>
          </a>
        </div>
      </section>

      {/* 02 SERVICES */}
      <section className="bright-services" id="bright-services">
        <div className="bright-services-head">
          <div>
            <div className="bright-section-num" style={{ color: 'var(--yellow)' }}>
              {t.servicesSection}
            </div>
            <h2 className="bright-h2" style={{ color: '#fff' }}>
              {t.servicesTitleStart}{' '}
              <i style={{ color: 'var(--yellow)' }}>{t.servicesTitleAccent}</i>
            </h2>
          </div>
          <div className="bright-heart" aria-hidden="true">
            ♡
          </div>
        </div>

        <div className="bright-services-grid">
          {servicesList.map((srv, idx) => {
            const cardColor =
              srv.cardColor || SERVICE_CARD_COLORS[idx % SERVICE_CARD_COLORS.length]
            return (
              <div
                key={srv.id}
                className="bright-service-card"
                style={{ background: cardColor }}
              >
                <div>
                  <div className="bright-service-num">{srv.code}</div>
                  <h3>{srv.title}</h3>
                  <p>{srv.description}</p>
                </div>

                <div className="bright-service-foot">
                  <span className="bright-service-price">{srv.price}</span>
                  <button
                    type="button"
                    onClick={() => handleSelectFormatAndBook(srv.title)}
                    className="bright-service-go cursor-pointer border-none"
                    aria-label={srv.title}
                  >
                    ↗
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        <div className="bright-included">
          <strong className="text-white uppercase text-xs tracking-widest">
            {t.includedLabel}
          </strong>
          {includedItems.map((item) => (
            <span key={item}>♡ {item}</span>
          ))}
        </div>
      </section>

      {/* 03 ABOUT */}
      <section className="bright-about" id="bright-about">
        <div className="bright-collage">
          <div className="bright-arch-main">
            <img src={data.aboutPhotoMain} alt={data.name} />
          </div>
          <div className="bright-arch-second">
            <img src={data.aboutPhotoSecond} alt={`${data.name} за работой`} />
          </div>
          <div className="bright-about-badge">{aboutBadge}</div>
        </div>

        <div>
          <div className="bright-section-num">{t.aboutSection}</div>
          <h2 className="bright-h2">
            {aboutTitleStart}{' '}
            <i style={{ color: 'var(--pink)' }}>{aboutTitleAccent}</i>
          </h2>

          <p className="mt-7 text-base leading-relaxed text-[#665265]">{aboutText}</p>
          <p className="mt-4 text-base leading-relaxed text-[#665265]">
            {aboutTextSecondary}
          </p>

          <div className="bright-facts">
            {facts.map((fact) => (
              <div key={fact.label}>
                <b>{fact.value}</b>
                <span>{fact.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STEPS */}
      <section className="bright-steps">
        <div className="bright-section-num">{t.stepsSection}</div>
        <h2 className="bright-h2">
          {t.stepsTitleStart}{' '}
          <i style={{ color: 'var(--pink)' }}>{t.stepsTitleAccent}</i>
        </h2>

        <div className="bright-steps-grid">
          {steps.map((step) => (
            <div className="bright-step-item" key={step.number}>
              <div className="bright-step-num">{step.number}</div>
              <div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* REVIEW */}
      <section className="bright-review">
        <div className="bright-love-note">{data.reviewBadge}</div>
        <blockquote>{reviewQuote}</blockquote>
        <div className="bright-review-author">{reviewAuthor}</div>
        <div className="bright-stars" aria-label="5 из 5">
          ★★★★★
        </div>
      </section>

      {/* BOOKING */}
      <section className="bright-booking" id="bright-booking">
        <div className="bright-booking-copy">
          <div className="bright-section-num" style={{ color: 'var(--yellow)' }}>
            {t.bookingKicker}
          </div>
          <h2 className="bright-h2" style={{ color: '#fff' }}>
            {t.bookingTitleStart}{' '}
            <i style={{ color: 'var(--yellow)' }}>{t.bookingTitleAccent}</i>
          </h2>
          <p className="mt-6 text-base leading-relaxed text-[#ffe4ed] max-w-md">
            {t.bookingDescription}
          </p>
          <a href={`mailto:${data.email}`}>{data.email}</a>

          <div className="bright-social-row mt-8">
            {socialLinks.map((soc) => (
              <a
                key={soc.name}
                href={soc.url}
                target="_blank"
                rel="noopener noreferrer"
                className="bright-social-icon text-white"
                title={soc.name}
                aria-label={soc.name}
              >
                {soc.icon}
              </a>
            ))}
          </div>
        </div>

        <div className="bright-booking-card">
          <form onSubmit={handleBookingSubmit}>
            <div className="bright-field">
              <label htmlFor="b-name">{t.formName}</label>
              <input
                id="b-name"
                type="text"
                required
                placeholder={t.formNamePlaceholder}
                value={bookingName}
                onChange={(e) => setBookingName(e.target.value)}
              />
            </div>

            <div className="bright-field">
              <label htmlFor="b-contact">{t.formContact}</label>
              <input
                id="b-contact"
                type="text"
                required
                placeholder={t.formContactPlaceholder}
                value={bookingContact}
                onChange={(e) => setBookingContact(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bright-field">
                <label htmlFor="b-format">{t.formFormat}</label>
                <select
                  id="b-format"
                  value={bookingFormat}
                  onChange={(e) => setBookingFormat(e.target.value)}
                >
                  <option value="">{t.formFormatDefault}</option>
                  {servicesList.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title} ({s.price})
                    </option>
                  ))}
                  <option value="Fashion">Fashion</option>
                </select>
              </div>

              <div className="bright-field">
                <label htmlFor="b-date">{t.formDate}</label>
                <input
                  id="b-date"
                  type="date"
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                />
              </div>
            </div>

            <div className="bright-field">
              <label htmlFor="b-idea">{t.formIdea}</label>
              <textarea
                id="b-idea"
                rows={2}
                placeholder={t.formIdeaPlaceholder}
                value={bookingMessage}
                onChange={(e) => setBookingMessage(e.target.value)}
              />
            </div>

            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              value={bookingWebsite}
              onChange={(e) => setBookingWebsite(e.target.value)}
              style={{
                position: 'absolute',
                left: '-9999px',
                width: '1px',
                height: '1px',
                opacity: 0,
                pointerEvents: 'none',
              }}
            />

            {bookingError && (
              <div className="mb-4 p-3.5 rounded-xl bg-rose-100 border border-rose-300 text-rose-700 text-xs font-bold">
                {bookingError}
              </div>
            )}

            {bookingSuccess && (
              <div className="mb-4 p-3.5 rounded-xl bg-[#ffd93d] text-[#321331] text-xs font-bold">
                {t.formSuccess}
              </div>
            )}

            <button type="submit" className="bright-submit">
              {t.formSubmit}
            </button>
          </form>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bright-footer">
        <div>
          <span className="bright-logo" style={{ color: '#fff9ed' }}>
            {data.brandLogoMain}
            <span style={{ color: 'var(--yellow)' }}>{data.brandLogoSub}</span>
          </span>
        </div>

        <div className="bright-social-row justify-start md:justify-center">
          {socialLinks.map((soc) => (
            <a
              key={soc.name}
              href={soc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="bright-social-icon text-[#fff9ed]"
              title={soc.name}
              aria-label={soc.name}
            >
              {soc.icon}
            </a>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-start md:justify-end gap-5 text-[11px] font-bold uppercase tracking-widest text-[#bcaabd]">
          <span>
            {footerLocation} © {new Date().getFullYear()}
          </span>
          <button
            type="button"
            onClick={openAdmin}
            className="px-3.5 py-1.5 rounded-full border border-[#ffd93d]/50 text-[#ffd93d] hover:bg-[#ffd93d] hover:text-[#321331] transition cursor-pointer"
          >
            {t.adminBtn}
          </button>
        </div>
      </footer>

      {/* LIGHTBOX */}
      {selectedWork && (
        <div
          className="fixed inset-0 z-50 bg-[#321331]/85 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedWork(null)}
        >
          <div
            className="max-w-3xl w-full bg-[#fff9ed] text-[#321331] rounded-[28px] overflow-hidden shadow-2xl border-4 border-[#ffd93d]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={selectedWork.imageUrl}
              alt={selectedWork.title}
              className="w-full max-h-[68vh] object-contain bg-[#200b1f]"
            />
            <div className="p-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <span className="bright-pill-tag">{selectedWork.category}</span>
                <h3 className="bright-display text-2xl mt-2 mb-1">{selectedWork.title}</h3>
                <p className="text-sm text-[#665265] m-0">{selectedWork.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const title = selectedWork.category
                    setSelectedWork(null)
                    handleSelectFormatAndBook(title)
                  }}
                  className="px-5 py-2.5 rounded-full bg-[#ff477e] text-white text-xs font-extrabold uppercase tracking-wider cursor-pointer border-none"
                >
                  {t.wantSame}
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedWork(null)}
                  className="px-4 py-2.5 rounded-full border border-[#321331]/30 text-xs font-bold uppercase cursor-pointer bg-transparent text-[#321331]"
                >
                  {t.close}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
