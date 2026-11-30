export type Lang = 'ru' | 'pl'

export const UI_TEXT: Record<
  Lang,
  {
    navWorks: string
    navServices: string
    navAbout: string
    ctaBook: string
    ctaChooseShoot: string
    scrollDown: string
    worksSection: string
    worksTitleStart: string
    worksTitleAccent: string
    worksIntro: string
    filterAll: string
    wantMyStory: string
    wantSame: string
    close: string
    servicesSection: string
    servicesTitleStart: string
    servicesTitleAccent: string
    includedLabel: string
    includedItems: string[]
    aboutSection: string
    aboutBadge: string
    aboutTitleStart: string
    aboutTitleAccent: string
    aboutText: string
    aboutTextSecondary: string
    facts: { value: string; label: string }[]
    stepsSection: string
    stepsTitleStart: string
    stepsTitleAccent: string
    steps: { number: string; title: string; description: string }[]
    reviewQuote: string
    reviewAuthor: string
    bookingKicker: string
    bookingTitleStart: string
    bookingTitleAccent: string
    bookingDescription: string
    formName: string
    formNamePlaceholder: string
    formContact: string
    formContactPlaceholder: string
    formFormat: string
    formFormatDefault: string
    formDate: string
    formIdea: string
    formIdeaPlaceholder: string
    formSubmit: string
    formSuccess: string
    adminBtn: string
    heroCity: string
    heroTravel: string
    heroTitleStart: string
    heroTitleAccent: string
    heroDescription: string
    stickerLabel: string
    footerLocation: string
    marqueeItems: string[]
    servicesDefault: { id: string; title: string; price: string; description: string }[]
  }
> = {
  ru: {
    navWorks: 'Работы',
    navServices: 'Съёмки и цены',
    navAbout: 'Обо мне',
    ctaBook: 'Хочу съёмку',
    ctaChooseShoot: 'Выбрать съёмку',
    scrollDown: 'ЛИСТАЙ ВНИЗ ↓',
    worksSection: '01 / Портфолио',
    worksTitleStart: 'Живые. Яркие.',
    worksTitleAccent: 'Ваши.',
    worksIntro: 'Каждая серия — как маленькое кино про вас настоящих.',
    filterAll: 'Все',
    wantMyStory: 'Хочу свою историю',
    wantSame: 'Хочу так же →',
    close: 'Закрыть',
    servicesSection: '02 / Съёмки и цены',
    servicesTitleStart: 'Выбери свой',
    servicesTitleAccent: 'формат',
    includedLabel: 'В каждой съёмке:',
    includedItems: [
      'Помощь с идеей и образом',
      'Готовые фото за 2–3 недели',
      'Закрытая онлайн-галерея',
    ],
    aboutSection: '03 / Привет! Я Мариа',
    aboutBadge: 'СНИМАЮ С ДУШОЙ',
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
    stepsSection: 'Всё просто',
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
    reviewQuote:
      '«Мы с мужем ужасно боялись камеры, а в итоге просмеялись всю прогулку по Старому городу. Мариа, фотографии пересматриваем каждый день!»',
    reviewAuthor: 'КАТЯ И МАРКИЯН · LOVE STORY В ВАРШАВЕ',
    bookingKicker: 'ГОТОВА?',
    bookingTitleStart: 'Давай сделаем',
    bookingTitleAccent: 'что-то красивое',
    bookingDescription:
      'Оставь заявку с желаемой датой и идеей — я отвечу в течение дня, подскажу свободные слоты и помогу всё организовать.',
    formName: 'Как тебя зовут?',
    formNamePlaceholder: 'Имя',
    formContact: 'Телефон или Telegram',
    formContactPlaceholder: '+48 000 000 000 или @username',
    formFormat: 'Какую съёмку хочешь?',
    formFormatDefault: 'Выбрать формат',
    formDate: 'Желаемая дата',
    formIdea: 'Пара слов об идее',
    formIdeaPlaceholder: 'Мечтаю о...',
    formSubmit: 'Отправить заявку →',
    formSuccess: 'Заявка отправлена! Я сохранила твои контакты и скоро напишу.',
    adminBtn: 'Админ-панель',
    heroCity: 'ВАРШАВА',
    heroTravel: 'СНИМАЮ ПО ПОЛЬШЕ И ЕВРОПЕ',
    heroTitleStart: 'С тобой',
    heroTitleAccent: 'всё красиво!',
    heroDescription:
      'Снимаю живые портреты, пары и свадьбы в Варшаве без заученных поз. Помогу раскрепоститься с первой минуты и поймаю моменты, в которые захочется вернуться.',
    stickerLabel: 'ЛЕТ ЛОВЛЮ МОМЕНТЫ',
    footerLocation: 'ВАРШАВА · ПОЛЬША',
    marqueeItems: ['ПОРТРЕТЫ', 'LOVE STORY', 'СВАДЬБЫ', 'FASHION'],
    servicesDefault: [
      {
        id: 'srv-1',
        title: 'Портрет',
        price: 'от 600 zł',
        description:
          '1,5 часа съемки в Варшаве, помощь с выбором студии и образа, 35 фото в авторской ретуши + все удачные кадры.',
      },
      {
        id: 'srv-2',
        title: 'Для двоих',
        price: 'от 850 zł',
        description:
          '2 часа прогулки или уютной домашней съемки без шаблонных поз. 50+ обработанных кадров.',
      },
      {
        id: 'srv-3',
        title: 'Свадьба',
        price: 'от 2 500 zł',
        description:
          'Полное сопровождение дня, помощь с таймингом, анонс из 20 фото на следующий день и вся серия за 3 недели.',
      },
    ],
  },
  pl: {
    navWorks: 'Portfolio',
    navServices: 'Oferta i ceny',
    navAbout: 'O mnie',
    ctaBook: 'Chcę sesję',
    ctaChooseShoot: 'Wybierz sesję',
    scrollDown: 'PRZEWIŃ W DÓŁ ↓',
    worksSection: '01 / Portfolio',
    worksTitleStart: 'Żywe. Jasne.',
    worksTitleAccent: 'Wasze.',
    worksIntro: 'Każda seria to mały film o Was — prawdziwych i bez pośpiechu.',
    filterAll: 'Wszystkie',
    wantMyStory: 'Chcę swoją historię',
    wantSame: 'Chcę podobnie →',
    close: 'Zamknij',
    servicesSection: '02 / Oferta i ceny',
    servicesTitleStart: 'Wybierz swój',
    servicesTitleAccent: 'format',
    includedLabel: 'W każdej sesji:',
    includedItems: [
      'Pomoc z pomysłem i stylizacją',
      'Gotowe zdjęcia w 2–3 tygodnie',
      'Prywatna galeria online',
    ],
    aboutSection: '03 / Cześć! Jestem Maria',
    aboutBadge: 'FOTOGRAFUJĘ SERCEM',
    aboutTitleStart: 'Łapię chwile,',
    aboutTitleAccent: 'w których jesteś sobą.',
    aboutText:
      'Mieszkam i fotografuję w Warszawie. Kocham naturalne światło, wiatr we włosach i szczery śmiech zamiast sztywnego pozowania. Na moich sesjach po prostu spacerujemy, rozmawiamy i słuchamy muzyki.',
    aboutTextSecondary:
      'Jeśli nie wiesz, co na siebie włożyć ani jak stanąć przed obiektywem — nie martw się. Wspólnie wybierzemy stylizacje i piękne miejsce w mieście lub przytulne studio.',
    facts: [
      { value: '350+', label: 'SESJI' },
      { value: '14', label: 'MIAST' },
      { value: '9 LAT', label: 'DOŚWIADCZENIA' },
    ],
    stepsSection: 'To proste',
    stepsTitleStart: 'Od wiadomości do',
    stepsTitleAccent: 'ulubionych zdjęć',
    steps: [
      {
        number: '01',
        title: 'Piszesz do mnie',
        description: 'Wybierasz termin i rodzaj sesji, a potem opowiadasz o swoim pomyśle.',
      },
      {
        number: '02',
        title: 'Przygotowania',
        description: 'Dobieramy wspólnie miejsce, studio i stylizacje, wysyłam inspiracje.',
      },
      {
        number: '03',
        title: 'Robimy zdjęcia!',
        description: 'Luźno, z muzyką i drobnymi wskazówkami — zero niezręcznej ciszy.',
      },
      {
        number: '04',
        title: 'Odbierasz galerię',
        description: 'Pierwsze kadry już po 2 dniach, a cała seria w prywatnej galerii do 3 tygodni.',
      },
    ],
    reviewQuote:
      '«Bardzo baliśmy się aparatu, a ostatecznie śmialiśmy się przez cały spacer po Starym Mieście. Maria, oglądamy te zdjęcia codziennie!»',
    reviewAuthor: 'KASIA I MAREK · LOVE STORY W WARSZAWIE',
    bookingKicker: 'GOTOWA?',
    bookingTitleStart: 'Stwórzmy razem',
    bookingTitleAccent: 'coś pięknego',
    bookingDescription:
      'Zostaw zgłoszenie z preferowaną datą i pomysłem — odezwę się tego samego dnia i ustalimy szczegóły.',
    formName: 'Jak masz na imię?',
    formNamePlaceholder: 'Imię',
    formContact: 'Telefon lub Telegram',
    formContactPlaceholder: '+48 000 000 000 lub @username',
    formFormat: 'Jaki rodzaj sesji?',
    formFormatDefault: 'Wybierz pakiet',
    formDate: 'Preferowana data',
    formIdea: 'Kilka słów o pomyśle',
    formIdeaPlaceholder: 'Marzę o...',
    formSubmit: 'Wyślij zgłoszenie →',
    formSuccess: 'Zgłoszenie wysłane! Zapisałam Twój kontakt i wkrótce się odezwę.',
    adminBtn: 'Panel admina',
    heroCity: 'WARSZAWA',
    heroTravel: 'SESJE W POLSCE I EUROPIE',
    heroTitleStart: 'Z Tobą',
    heroTitleAccent: 'wszystko gra!',
    heroDescription:
      'Tworzę naturalne portrety, sesje dla par i reportaże ślubne w Warszawie bez sztywnego pozowania. Pomogę Ci poczuć się swobodnie od pierwszej minuty.',
    stickerLabel: 'LAT ŁAPIĘ CHWILE',
    footerLocation: 'WARSZAWA · POLSKA',
    marqueeItems: ['PORTRETY', 'LOVE STORY', 'ŚLUBY', 'FASHION'],
    servicesDefault: [
      {
        id: 'srv-1',
        title: 'Portret',
        price: 'od 600 zł',
        description:
          '1,5 godziny sesji w Warszawie, pomoc w doborze studia i stylizacji, 35 zdjęć po autorskiej obróbce.',
      },
      {
        id: 'srv-2',
        title: 'Dla dwojga',
        price: 'od 850 zł',
        description:
          '2 godziny spaceru lub domowej sesji bez sztucznych póz. Ponad 50 gotowych kadrów.',
      },
      {
        id: 'srv-3',
        title: 'Ślub',
        price: 'od 2 500 zł',
        description:
          'Pełen reportaż dnia ślubu, pomoc z harmonogramem, 20 zdjęć już następnego dnia.',
      },
    ],
  },
}
