import {
  AboutData,
  SkillCategory,
  Project,
  Service,
  Certificate,
  ContactData,
  FunFact,
} from '@/types';

export const aboutData: AboutData = {
  lead: { uz: "Salom, men Akromman. Toshkentda yashayman va backend yozaman — ko‘pincha Python’da.", ru: "Привет, я Акром. Живу в Ташкенте и пишу backend — чаще всего на Python.", en: "Hi, I’m Akrom. I live in Tashkent and I build backends, mostly in Python." },
  body: { uz: "Dasturlashga qiziqishim oddiy savoldan boshlangan: “Bu narsa ichida qanday ishlaydi?” Bugun ham meni shu savol harakatlantiradi. Tugmani bosganingizda server nima qiladi, ma’lumot qayerga ketadi va biror narsa buzilsa nima bo‘ladi — shularni tushunishni yaxshi ko‘raman.\n\nOdatda FastAPI yoki Django, PostgreSQL, Redis va Docker bilan ishlayman. O‘qishda kiberxavfsizlik yo‘nalishidaman, shuning uchun kod yozayotganda “buni qanday buzish mumkin?” deb ham o‘ylayman. Bu odat autentifikatsiya va ruxsatlar bilan ehtiyotroq ishlashga yordam beradi.\n\nBo‘sh vaqtimda o‘zimga kerakli narsalarni yasayman: masalan JARVIS — desktop AI yordamchisi — GitHub’da kutganimdan ko‘proq e’tibor oldi. Men hali o‘rganyapman va buni yashirmayman. Sodda, tushunarli va uzoq ishlaydigan kod yozishga harakat qilaman.", ru: "Всё началось с простого вопроса: «А как это устроено внутри?» Он до сих пор меня и двигает. Мне нравится разбираться, что делает сервер после нажатия кнопки, куда уходят данные и что будет, если что-то сломается.\n\nОбычно я работаю с FastAPI или Django, PostgreSQL, Redis и Docker. Учусь на кибербезопасности, поэтому, когда пишу код, заодно думаю: «А как это можно взломать?» Эта привычка помогает аккуратнее делать авторизацию и права доступа.\n\nВ свободное время делаю вещи, которые нужны мне самому. Например, JARVIS — desktop AI-ассистент — получил на GitHub больше внимания, чем я ожидал. Я всё ещё учусь и не скрываю этого. Стараюсь писать простой, понятный код, который долго работает.", en: "It started with a simple question: “How does this actually work inside?” That question still drives me. I enjoy finding out what a server does after you press a button, where the data goes, and what happens when something breaks.\n\nMost of the time I work with FastAPI or Django, PostgreSQL, Redis and Docker. I study cybersecurity, so while I write code I also ask myself, “How could someone break this?” That habit makes me more careful with login and permissions.\n\nIn my free time I build things that I need myself. One of them, JARVIS, a desktop AI assistant, got much more attention on GitHub than I expected. I’m still learning, and I don’t hide it. I try to write simple, clear code that keeps working for a long time." },
  highlights: [
    {
      title: {
        uz: 'Muhandislik tafakkuri',
        ru: 'Инженерный подход',
        en: 'Engineering mindset',
      },
      description: {
        uz: 'Toza arxitektura, samarali ma’lumotlar bilan ishlash va uzoq muddat xizmat qiladigan backend tizimlariga e’tibor beraman.',
        ru: 'Я уделяю внимание чистой архитектуре, эффективной работе с данными и backend-системам, рассчитанным на долгую работу.',
        en: 'I care about clean architecture, efficient data handling, and backend systems built to last.',
      },
    },
    {
      title: {
        uz: 'Loyihalashdan boshlab xavfsizlik',
        ru: 'Безопасность с самого начала',
        en: 'Security by design',
      },
      description: {
        uz: 'Backend muhandisligini kiberxavfsizlik bo‘yicha bilimlarim bilan uyg‘unlashtirib, xavfsizlikni ishlab chiqish jarayonining boshidanoq hisobga olaman.',
        ru: 'Я учитываю безопасность с самого начала разработки, сочетая backend-инженерию с углубляющимися знаниями в кибербезопасности.',
        en: 'I approach development with security in mind, combining backend engineering with a growing understanding of cybersecurity.',
      },
    },
    {
      title: {
        uz: 'Maqsadli yechimlar',
        ru: 'Осмысленная разработка',
        en: 'Building with purpose',
      },
      description: {
        uz: 'Amaliy yechimlar, muntazam takomillashish va g‘oyalarni ishlaydigan mahsulotlarga aylantirishga e’tibor beraman.',
        ru: 'Я сосредоточен на практичных решениях, постоянном развитии и превращении идей в работающие продукты.',
        en: 'I focus on practical solutions, continuous improvement, and turning ideas into functional products.',
      },
    },
  ],
  technicalProfile: [
    {
      title: { uz: 'Backend', ru: 'Backend', en: 'Backend' },
      technologies: ['Python', 'FastAPI', 'Django', 'DRF', 'SQLAlchemy', 'Celery', 'Aiogram'],
    },
    {
      title: { uz: 'Ma’lumotlar va xabarlar', ru: 'Данные и обмен сообщениями', en: 'Data & Messaging' },
      technologies: ['PostgreSQL', 'Redis', 'RabbitMQ', 'MinIO'],
    },
    {
      title: { uz: 'Xavfsizlik', ru: 'Безопасность', en: 'Security' },
      technologies: ['JWT', 'OAuth2', 'RBAC', 'Secure API Design'],
    },
    {
      title: { uz: 'Infratuzilma', ru: 'Инфраструктура', en: 'Infrastructure' },
      technologies: ['Docker', 'NGINX', 'Prometheus', 'Grafana', 'Sentry'],
    },
  ],
  timeline: [
    {
      role: {
        uz: 'Mustaqil backend dasturchi',
        ru: 'Независимый backend-разработчик',
        en: 'Independent Backend Developer',
      },
      year: {
        uz: '2024 — hozirgacha',
        ru: '2024 — настоящее время',
        en: '2024 — Present',
      },
      description: {
        uz: 'Shaxsiy va freelance loyihalar ustida ishlash, REST API yaratish, autentifikatsiya va avtorizatsiyani joriy etish, ma’lumotlar bazalarini optimallashtirish hamda deployment va backend infratuzilmasi bilan ishlash.',
        ru: 'Работа над личными и freelance-проектами: разработка REST API, внедрение аутентификации и авторизации, оптимизация баз данных, настройка deployment и backend-инфраструктуры.',
        en: 'Building personal and freelance projects, developing REST APIs, implementing authentication and authorization, optimizing databases, and working with deployment and backend infrastructure.',
      },
    },
    {
      role: {
        uz: 'Najot Ta’lim / Backend dasturlash',
        ru: 'Najot Ta’lim / Backend-разработка',
        en: 'Najot Ta’lim / Backend Development',
      },
      year: {
        uz: '2023 — 2024',
        ru: '2023 — 2024',
        en: '2023 — 2024',
      },
      description: {
        uz: 'Python, Django, REST API, ma’lumotlar bazasi asoslari va backend dasturlash bo‘yicha jadal ta’lim.',
        ru: 'Интенсивное обучение Python, Django, REST API, основам баз данных и backend-разработки.',
        en: 'Focused training in Python, Django, REST APIs, database fundamentals, and backend development.',
      },
    },
    {
      role: {
        uz: 'Amity University / Kiberxavfsizlik',
        ru: 'Amity University / Кибербезопасность',
        en: 'Amity University / Cybersecurity',
      },
      year: {
        uz: '2-kurs — hozirda',
        ru: '2-й курс — сейчас',
        en: '2nd year — Present',
      },
      description: {
        uz: 'Kiberxavfsizlik yo‘nalishida 2-kurs talabasi.',
        ru: 'Студент 2-го курса по направлению «Кибербезопасность».',
        en: 'Second-year student in the Cybersecurity program.',
      },
      isLive: true,
    },
    {
      role: {
        uz: 'International Digital University / Foundation',
        ru: 'International Digital University / Foundation',
        en: 'International Digital University / Foundation',
      },
      year: {
        uz: 'Tugallangan',
        ru: 'Завершено',
        en: 'Completed',
      },
      description: {
        uz: 'International Digital University’da Foundation dasturini tamomlagan.',
        ru: 'Завершил программу Foundation в International Digital University.',
        en: 'Completed the Foundation program at International Digital University.',
      },
    },
  ],
};

export const skillsData: SkillCategory[] = [
  {
    title: 'Backend',
    items: [
      { name: 'Python', href: 'https://www.python.org/', icon: 'PY', accent: '#3d8bfd' },
      { name: 'FastAPI', href: 'https://fastapi.tiangolo.com/', icon: 'FA', accent: '#00c7a9' },
      { name: 'Django', href: 'https://www.djangoproject.com/', icon: 'DJ', accent: '#0ea5e9' },
      { name: 'DRF', href: 'https://www.django-rest-framework.org/', icon: 'DR', accent: '#06b6d4' },
      { name: 'Celery', href: 'https://docs.celeryq.dev/', icon: 'CL', accent: '#f59e0b' },
      { name: 'Aiogram', href: 'https://docs.aiogram.dev/', icon: 'AI', accent: '#8b5cf6' },
    ],
  },
  {
    title: 'Data',
    items: [
      { name: 'PostgreSQL', href: 'https://www.postgresql.org/', icon: 'PG', accent: '#336791' },
      { name: 'Redis', href: 'https://redis.io/', icon: 'RD', accent: '#dc2626' },
      { name: 'RabbitMQ', href: 'https://www.rabbitmq.com/', icon: 'RMQ', accent: '#f97316' },
    ],
  },
  {
    title: 'Cybersecurity',
    items: [
      { name: 'Kali Linux', href: 'https://www.kali.org/', icon: 'KL', accent: '#557C94' },
      { name: 'Burp Suite', href: 'https://portswigger.net/burp', icon: 'BS', accent: '#FF6633' },
      { name: 'Nmap', href: 'https://nmap.org/', icon: 'NM', accent: '#4E7D96' },
      { name: 'Wireshark', href: 'https://www.wireshark.org/', icon: 'WS', accent: '#1679A1' },
      { name: 'Metasploit', href: 'https://www.metasploit.com/', icon: 'MS', accent: '#2596CD' },
      { name: 'OWASP ZAP', href: 'https://www.zaproxy.org/', icon: 'ZAP', accent: '#00549E' },
      { name: 'SQLmap', href: 'https://sqlmap.org/', icon: 'SQL', accent: '#E45B20' },
      { name: 'Gobuster', href: 'https://github.com/OJ/gobuster', icon: 'GB', accent: '#6D8E3A' },
    ],
  },
  {
    title: 'DevOps',
    items: [
      { name: 'Linux', href: 'https://kernel.org/', icon: 'LX', accent: '#FCC624' },
      { name: 'Git', href: 'https://git-scm.com/', icon: 'GT', accent: '#F05032' },
      { name: 'Docker', href: 'https://www.docker.com/', icon: 'DK', accent: '#0ea5e9' },
      { name: 'NGINX', href: 'https://nginx.org/', icon: 'NX', accent: '#009639' },
      { name: 'Prometheus', href: 'https://prometheus.io/', icon: 'PM', accent: '#e6522c' },
      { name: 'Grafana', href: 'https://grafana.com/', icon: 'GF', accent: '#f59e0b' },
      { name: 'Sentry', href: 'https://sentry.io/', icon: 'SN', accent: '#f43f5e' },
    ],
  },
  {
    title: 'Frontend',
    items: [
      { name: 'HTML', href: 'https://developer.mozilla.org/en-US/docs/Web/HTML', icon: 'H5', accent: '#E34F26' },
      { name: 'CSS', href: 'https://developer.mozilla.org/en-US/docs/Web/CSS', icon: 'C3', accent: '#1572B6' },
      { name: 'JavaScript', href: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', icon: 'JS', accent: '#F7DF1E' },
      { name: 'React', href: 'https://react.dev/', icon: 'RE', accent: '#61dafb' },
      { name: 'Next.js', href: 'https://nextjs.org/', icon: 'NX', accent: '#ffffff' },
      { name: 'TypeScript', href: 'https://www.typescriptlang.org/', icon: 'TS', accent: '#3178c6' },
      { name: 'Tailwind', href: 'https://tailwindcss.com/', icon: 'TW', accent: '#38bdf8' },
    ],
  },
];

export const projectsData: Project[] = [
  {
    id: 1,
    title: "JARVIS",
    subtitle: { uz: "Desktop AI yordamchi", ru: "Desktop AI-ассистент", en: "Desktop AI assistant" },
    description: { uz: "Kompyuter bilan ovoz orqali gaplashadigan AI yordamchi. Gemini Live bilan jonli suhbat, ekranni ko‘rish, xotira, plugin’lar va MCP ulanishlari bor. Eng muhim qoida: AI faqat taklif qiladi, amalni esa dastur tekshirib bajaradi.", ru: "AI-ассистент, с которым можно разговаривать голосом прямо на компьютере. Есть живой диалог через Gemini Live, распознавание экрана, память, плагины и подключения по MCP. Главное правило: AI только предлагает, а проверяет и выполняет действие само приложение.", en: "An AI assistant you can talk to on your computer. It has live voice chat with Gemini Live, screen understanding, memory, plugins and MCP connections. The main rule: the AI only suggests, and the app checks and runs every action." },
    pills: ["Python", "PyQt6", "Gemini Live", "MCP", "Plugins"],
    hue: 188,
    images: ["/projects/jarvis.webp"],
    github: "https://github.com/RustamovAkrom/JARVIS",
    live: null,
    stars: 195,
    isPublic: true,
  },
  {
    id: 2,
    title: "MediaLoader",
    subtitle: { uz: "Video va audio yuklagich", ru: "Загрузчик видео и аудио", en: "Video and audio downloader" },
    description: { uz: "Go va Fyne’da yozilgan desktop dastur. YouTube, Instagram va boshqa saytlardan video yoki MP3 yuklaydi, navbat va tarix bor. Bitta .exe fayl: o‘rnatish kerak emas, yt-dlp va FFmpeg ichida.", ru: "Desktop-приложение на Go и Fyne. Скачивает видео или MP3 с YouTube, Instagram и других сайтов, есть очередь и история. Один .exe файл: устанавливать ничего не нужно, yt-dlp и FFmpeg уже внутри.", en: "A desktop app written in Go with Fyne. It downloads video or MP3 from YouTube, Instagram and other sites, with a queue and history. It is one .exe file: nothing to install, yt-dlp and FFmpeg are inside." },
    pills: ["Go", "Fyne", "yt-dlp", "FFmpeg"],
    hue: 258,
    images: ["/projects/medialoader.webp", "/projects/medialoader-download.webp", "/projects/medialoader-queue.webp", "/projects/medialoader-light.webp"],
    github: "https://github.com/RustamovAkrom/MediaLoader",
    live: "https://github.com/RustamovAkrom/MediaLoader/releases/latest",
    stars: null,
    isPublic: true,
  },
  {
    id: 3,
    title: "Marketplace API",
    subtitle: { uz: "E-commerce backend", ru: "Backend маркетплейса", en: "E-commerce backend" },
    description: { uz: "FastAPI’da yozilgan marketpleys backend’i. Xaridor, sotuvchi, kuryer va admin rollari, access/refresh tokenlar, mahsulot variantlari, savat va buyurtmalar bor. Rasmda — ma’lumotlar bazasi sxemasi.", ru: "Backend маркетплейса на FastAPI. Роли покупателя, продавца, курьера и админа, access/refresh-токены, варианты товаров, корзина и заказы. На картинке — схема базы данных.", en: "A marketplace backend built with FastAPI. It has buyer, seller, courier and admin roles, access and refresh tokens, product variants, a cart and orders. The picture shows the database schema." },
    pills: ["FastAPI", "SQLAlchemy 2", "PostgreSQL", "Alembic", "Pytest"],
    hue: 160,
    images: ["/projects/marketplace.webp"],
    github: "https://github.com/RustamovAkrom/Marketplace-FastAPI",
    live: null,
    stars: null,
    isPublic: true,
  },
  {
    id: 4,
    title: "Nebula Chat",
    subtitle: { uz: "Real-time chat", ru: "Чат в реальном времени", en: "Real-time chat" },
    description: { uz: "WebSocket asosidagi to‘liq chat ilovasi: shaxsiy va guruh xabarlari, “yozmoqda…” belgisi, online holat va xabarlar tarixi. Docker Compose bilan bitta buyruqda ishga tushadi.", ru: "Полноценный чат на WebSocket: личные и групповые сообщения, индикатор «печатает…», статус online и история. Запускается одной командой через Docker Compose.", en: "A full chat app over WebSockets: direct and group messages, a typing indicator, online status and message history. One Docker Compose command starts everything." },
    pills: ["Django", "WebSocket", "PostgreSQL", "Redis", "React", "Docker"],
    hue: 190,
    images: ["/projects/nebula-chat.webp"],
    github: "https://github.com/RustamovAkrom/nebula-os",
    live: null,
    stars: null,
    isPublic: true,
  },
  {
    id: 5,
    title: "DevQuiz",
    subtitle: { uz: "Dasturchilar uchun test platformasi", ru: "Квизы для разработчиков", en: "Quizzes for developers" },
    description: { uz: "Python, SQL, Docker va boshqa mavzularda bilimni tekshiradigan platforma. XP, daraja, streak, nishonlar va reyting bor. Backend — GraphQL API, frontend — Vue.", ru: "Платформа для проверки знаний по Python, SQL, Docker и другим темам. Есть XP, уровни, серии, значки и рейтинг. Backend — GraphQL API, frontend — Vue.", en: "A place to test your knowledge of Python, SQL, Docker and more. It has XP, levels, streaks, badges and a leaderboard. The backend is a GraphQL API and the frontend is Vue." },
    pills: ["FastAPI", "GraphQL", "PostgreSQL", "Vue 3"],
    hue: 245,
    images: ["/projects/devquiz.webp"],
    github: "https://github.com/RustamovAkrom/devquiz-backend",
    live: "https://devquiz-frontend-three.vercel.app",
    stars: null,
    isPublic: true,
  },
  {
    id: 6,
    title: "Voices Assistant",
    subtitle: { uz: "Windows uchun ovozli yordamchi", ru: "Голосовой ассистент для Windows", en: "Voice assistant for Windows" },
    description: { uz: "O‘zbek, rus va ingliz tillarida buyruq tushunadigan ovozli yordamchi. Internet bo‘lmasa Vosk bilan offline ishlaydi, bo‘lsa Gemini’ga murojaat qiladi. Har bir ko‘nikma alohida modul.", ru: "Голосовой ассистент, который понимает команды на узбекском, русском и английском. Без интернета работает через Vosk, с интернетом может обратиться к Gemini. Каждый навык — отдельный модуль.", en: "A voice assistant that understands Uzbek, Russian and English. Without internet it works offline with Vosk, and online it can ask Gemini. Every skill is a separate module." },
    pills: ["Python", "Vosk", "Silero TTS", "Gemini"],
    hue: 205,
    images: ["/projects/voice-assistant.webp"],
    github: "https://github.com/RustamovAkrom/Voices-Assistant-For-Windows",
    live: null,
    stars: null,
    isPublic: true,
  },
  {
    id: 7,
    title: "Viberfy",
    subtitle: { uz: "Musiqa platformasi", ru: "Музыкальная платформа", en: "Music platform" },
    description: { uz: "Django REST Framework va Next.js’dagi musiqa platformasi: JWT bilan kirish, treklar va playlist’lar, Celery’da fon vazifalari, Prometheus va Sentry orqali kuzatuv.", ru: "Музыкальная платформа на Django REST Framework и Next.js: вход по JWT, треки и плейлисты, фоновые задачи в Celery, мониторинг через Prometheus и Sentry.", en: "A music platform with Django REST Framework and Next.js: JWT login, tracks and playlists, background jobs in Celery, and monitoring with Prometheus and Sentry." },
    pills: ["Django", "DRF", "Celery", "Next.js", "Sentry"],
    hue: 330,
    images: ["/projects/viberfy.webp"],
    github: "https://github.com/RustamovAkrom/Viberfy",
    live: null,
    stars: null,
    isPublic: true,
  },
  {
    id: 8,
    title: "E-Commerce Platform",
    subtitle: { uz: "Full stack marketplace", ru: "Full stack маркетплейс", en: "Full stack marketplace" },
    description: { uz: "Uch qismdan iborat do‘kon: FastAPI backend, Next.js frontend va Telegram bot. Fayllar MinIO’da saqlanadi, hammasi Docker Compose va Nginx bilan ishga tushadi.", ru: "Магазин из трёх частей: backend на FastAPI, frontend на Next.js и Telegram-бот. Файлы лежат в MinIO, всё поднимается через Docker Compose и Nginx.", en: "A shop with three parts: a FastAPI backend, a Next.js frontend and a Telegram bot. Files live in MinIO, and Docker Compose with Nginx runs it all." },
    pills: ["FastAPI", "Next.js", "Aiogram 3", "Redis", "MinIO", "NGINX"],
    hue: 28,
    images: [],
    github: "https://github.com/RustamovAkrom/E-Commerce",
    live: null,
    stars: null,
    isPublic: true,
  },
  {
    id: 9,
    title: "Assets CRM",
    subtitle: { uz: "Aktivlarni boshqarish tizimi", ru: "Система учёта активов", en: "Asset management system" },
    description: { uz: "Davlat tashkiloti uchun aktivlarni ro‘yxatga olish va kuzatish tizimi: rolga asoslangan ruxsatlar (RBAC), audit jurnali, fon vazifalari va production deployment. Kod yopiq.", ru: "Система учёта и отслеживания активов для государственной организации: права по ролям (RBAC), журнал аудита, фоновые задачи и production-развёртывание. Код закрыт.", en: "A system to register and track assets for a government organization: role-based permissions (RBAC), an audit log, background jobs and production deployment. The code is private." },
    pills: ["FastAPI", "PostgreSQL", "Celery", "Redis", "Docker", "Pytest"],
    hue: 140,
    images: [],
    github: null,
    live: null,
    stars: null,
    isPublic: false,
  },
];

export const servicesData: Service[] = [
  {
    id: 1,
    title: {
      uz: 'Biznes uchun sayt va landing page',
      ru: 'Сайт или landing page для бизнеса',
      en: 'Business websites and landing pages',
    },
    description: {
      uz: 'Xizmat va mahsulotlaringizni aniq ko‘rsatadigan, mobilga mos va mijozlarni murojaatga olib keladigan sayt.',
      ru: 'Покажет услуги и преимущества компании, удобно откроется на телефоне и поможет посетителю оставить заявку.',
      en: 'Present your services clearly, work smoothly on mobile, and guide visitors toward contacting your business.',
    },
    icon: 'code',
  },
  {
    id: 2,
    title: {
      uz: 'Shaxsiy portfolio va CV sayti',
      ru: 'Личный сайт-портфолио и CV',
      en: 'Personal portfolio and career website',
    },
    description: {
      uz: 'Mutaxassisligingiz, tajribangiz va loyihalaringizni bitta professional sahifada jamlab, ish beruvchi yoki mijozlarga taqdim eting.',
      ru: 'Соберу опыт, проекты и контакты в персональном сайте, который удобно отправить работодателю или потенциальному клиенту.',
      en: 'Bring your experience, projects, and contact details together in a polished site for employers and clients.',
    },
    icon: 'code',
  },
  {
    id: 3,
    title: {
      uz: 'Internet-do‘kon va buyurtmalar',
      ru: 'Интернет-магазин и приём заказов',
      en: 'Online store and order flow',
    },
    description: {
      uz: 'Mahsulot katalogi, buyurtma berish va boshqaruv paneli bilan savdoni internetga olib chiqadigan web-sayt.',
      ru: 'Каталог товаров, оформление заказов и админ-панель — чтобы начать принимать и обрабатывать продажи онлайн.',
      en: 'A product catalog, checkout flow, and admin tools to start taking and managing orders online.',
    },
    icon: 'database',
  },
  {
    id: 4,
    title: {
      uz: 'Backend-servisni noldan productiongacha yaratish',
      ru: 'Создание backend-сервиса с нуля до production',
      en: 'Build a backend service from scratch to production',
    },
    description: {
      uz: 'Talablarni aniqlashdan FastAPI yoki Django’da API, autentifikatsiya va ma’lumotlar bazasini yaratish, Docker orqali joylashtirish va production muhitiga tayyorlashgacha.',
      ru: 'От проектирования API, авторизации и базы данных на FastAPI/Django до Docker-развёртывания, документации и подготовки к production.',
      en: 'From API, authentication, and database design with FastAPI/Django to Docker deployment, documentation, and production readiness.',
    },
    icon: 'code',
  },
  {
    id: 5,
    title: {
      uz: 'Telegram-botlar va avtomatlashtirish',
      ru: 'Telegram-боты и автоматизация',
      en: 'Telegram bots and automation',
    },
    description: {
      uz: 'Buyurtmalar, bildirishnomalar va takroriy ishlarni bot orqali boshqaring. Aiogram yordamida botni API, ma’lumotlar bazasi va tashqi xizmatlarga ulayman.',
      ru: 'Заказы, уведомления и повторяющиеся задачи — в одном боте. Подключу Telegram через Aiogram к API, базе данных и нужным сервисам.',
      en: 'Handle orders, notifications, and repetitive tasks through a bot. I connect Telegram with your APIs, database, and external services using Aiogram.',
    },
    icon: 'bot',
  },
  {
    id: 6,
    title: {
      uz: 'Tashqi servislarni ulash',
      ru: 'Интеграция внешних сервисов',
      en: 'Third-party service integrations',
    },
    description: {
      uz: 'Sayt yoki backendni to‘lov, xarita, CRM, AI va boshqa API xizmatlariga ulab, ma’lumot almashinuvini avtomatlashtiraman.',
      ru: 'Подключу сайт или backend к платежам, CRM, картам, AI API и другим сервисам, чтобы данные передавались автоматически.',
      en: 'Connect your website or backend to payment providers, CRMs, maps, AI APIs, and other services.',
    },
    icon: 'link',
  },
  {
    id: 7,
    title: {
      uz: 'Mavjud backend-servisni yaxshilash',
      ru: 'Улучшение существующего backend-сервиса',
      en: 'Improve an existing backend service',
    },
    description: {
      uz: 'Mavjud kod va arxitekturani tahlil qilib, unumdorlik, barqarorlik va xavfsizlik muammolarini aniqlayman. Tuzatishlarni kiritib, servisni yaxshilayman.',
      ru: 'Проанализирую код и архитектуру, найду проблемы с производительностью, стабильностью и безопасностью, затем предложу и внесу улучшения.',
      en: 'Review the code and architecture, identify performance, reliability, and security issues, then implement practical improvements.',
    },
    icon: 'zap',
  },
];

export const certificatesData: Certificate[] = [
  {
    id: 1,
    title: {
      uz: "Backend Python Django (Standard)",
      ru: "Backend Python Django (Standard)",
      en: "Backend Python Django (Standard)",
    },
    issuer: "Najot Ta'lim",
    description: {
      uz: "Python, Django, REST API, PostgreSQL, autentifikatsiya, joylashuv va haqiqiy loyiha ishlab chiqishga yo‘naltirilgan intensiv backend dasturlash dasturini tamomladim.",
      ru: "Я успешно завершил интенсивную программу backend-разработки, охватывающую Python, Django, REST API, PostgreSQL, аутентификацию, развёртывание и разработку реального проекта.",
      en: "I completed an intensive backend programming program focused on Python, Django, REST API, PostgreSQL, authentication, deployment and building a real-world project.",
    },
    issueDate: '2024',
    image: '/certificates/NAJOT_TALIM_CERTIFICATE.webp',
    category: 'Backend',
    featured: true,
  },
  {
    id: 2,
    title: {
      uz: "Backend Python Django Diploma",
      ru: "Backend Python Django Diploma",
      en: "Backend Python Django Diploma",
    },
    issuer: "Najot Ta'lim",
    description: {
      uz: "Backend Python Django (Standard) dasturini muvaffaqiyatli tamomlab, barcha bitirish talablari bajarildi.",
      ru: "Я успешно окончил программу Backend Python Django (Standard) и выполнил все требования для выпуска.",
      en: "I successfully completed the Backend Python Django (Standard) program and met all graduation requirements.",
    },
    issueDate: '2024',
    image: '/certificates/NAJOT_TALIM_DIPLOM.webp',
    category: 'Backend',
    featured: true,
  },
  {
    id: 3,
    title: {
      uz: 'International Cybersecurity CTF 2026',
      ru: 'International Cybersecurity CTF 2026',
      en: 'International Cybersecurity CTF 2026',
    },
    issuer: 'Central Asian University',
    description: {
      uz: 'Xalqaro Kibertahdid CTF musobaqasida ishtirok etib, amaliy muammolarni hal qilish va kibertahdid ko‘nikmalarini namoyish etdim.',
      ru: 'Я принял участие в международном соревновании по кибербезопасности CTF, продемонстрировав навыки решения практических задач и кибербезопасности.',
      en: 'I participated in the International Cybersecurity CTF competition, demonstrating practical problem-solving and cybersecurity skills.',
    },
    issueDate: '2026',
    image: '/certificates/CAU_TEACH_HACK_26_CERTIFICATE.webp',
    category: 'Cybersecurity',
    featured: true,
  },
  {
    id: 4,
    title: {
      uz: 'Neurogansta Training Program',
      ru: 'Neurogansta Training Program',
      en: 'Neurogansta Training Program',
    },
    issuer: 'Neurogansta',
    description: {
      uz: 'Neurogansta sertifikatlashtirish dasturini AI va neyron tarmoqlarni amaliy ravishda sozlash hamda ishlab chiqarishga tayyor ML pipeline’lari bo‘yicha tamomladim.',
      ru: 'Я прошел программу сертификации Neurogansta по практическому конфигурированию AI и нейронных сетей, а также production-ready ML-пайплайнам.',
      en: 'I completed the Neurogansta certification program on practically configuring AI and neural networks and production-ready ML pipelines.',
    },
    issueDate: '2025',
    image: '/certificates/NEUROGANSTA_SERTIFICATE.webp',
    category: 'AI & ML',
    featured: false,
  },
  {
    id: 5,
    title: {
      uz: 'Foundation sertifikati',
      ru: 'Сертификат Foundation',
      en: 'Foundation Certificate',
    },
    issuer: 'International Digital University',
    description: {
      uz: 'International Digital University tasdiqlangan Foundation dasturini muvaffaqiyatli tamomladim.',
      ru: 'Я успешно завершил утверждённую программу Foundation в International Digital University.',
      en: 'I successfully completed the approved Foundation Programme at International Digital University.',
    },
    issueDate: '20.07.2026',
    image: '/certificates/FOUNDATION_CERTIFICATE.webp',
    category: 'Education',
    featured: true,
  },
];

export const contactData: ContactData = {
  description: {
    uz: 'Backend tizimlar, API xizmatlar yoki yangi imkoniyatlar bo‘yicha hamkorlik uchun bog‘lanishingiz mumkin.',
    ru: 'Вы можете связаться со мной для сотрудничества по backend-системам, API-сервисам или новым возможностям.',
    en: 'You can get in touch to collaborate on backend systems, API services, or new opportunities.',
  },
  social: {
    github: {
      url: 'https://github.com/RustamovAkrom',
      username: 'github.com/RustamovAkrom',
    },
    linkedin: {
      url: 'https://www.linkedin.com/in/akrom-rustamov',
      username: 'LinkedIn',
    },
    telegram: {
      url: 'https://t.me/Akrom_Rustamov',
      username: '@Akrom_Rustamov',
    },
    hackthebox: {
      url: 'https://profile.hackthebox.com/profile/019ff68d-b399-7237-a62e-b85bbafe0582',
      username: 'Hack The Box',
    },
  },
};

export const funFactsData: FunFact[] = [
  {
    label: { uz: 'Yakunlangan Loyihalar', ru: 'Завершённых проектов', en: 'Completed Projects' },
    value: 40,
    suffix: { uz: '+', ru: '+', en: '+' },
    icon: 'projects',
  },
  {
    label: { uz: 'Texnologiyalar', ru: 'Технологий', en: 'Technologies' },
    value: 25,
    suffix: { uz: '+', ru: '+', en: '+' },
    icon: 'tech',
  },
  {
    label: { uz: 'Git Commits', ru: 'Git Commits', en: 'Git Commits' },
    value: 1200,
    suffix: { uz: '+', ru: '+', en: '+' },
    icon: 'git',
  },
  {
    label: { uz: 'Backend Tajriba', ru: 'Лет опыта', en: 'Years Experience' },
    value: 2,
    suffix: { uz: ' yil', ru: ' лет', en: ' yrs' },
    icon: 'exp',
  },
];

export const quoteData = {
  text: 'First, solve the problem. Then, write the code.',
  author: 'John Johnson',
};

export const githubUsername = 'RustamovAkrom';
