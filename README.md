# Общински младежки съвет - Уебсайт

Модерен уебсайт за Общински младежки съвет, създаден с Next.js 14, TailwindCSS и Prisma.

## Функционалности

### Публична част
- 📘 **Списания** - разглеждане на младежки списания с реалистична page-flip анимация
- 📰 **Статии** - новини, блог постове и влог съдържание
- 📚 **Архив** - достъп до всички стари издания
- 📱 **Responsive** - оптимизиран за всички устройства
- ⏰ **Автоматично архивиране** - списанията се архивират автоматично по зададена дата

### Админ панел
- 🔐 Защитен достъп само за администратори
- 📖 CRUD за списания с PDF и image upload
- ✍️ Rich text editor за статии (Tiptap)
- 👥 Управление на потребители (за супер админи)
- 🗓️ Планиране на публикуване и архивиране

## Технологии

- **Framework**: Next.js 14 (App Router)
- **Styling**: TailwindCSS + shadcn/ui
- **Database**: PostgreSQL (Neon)
- **ORM**: Prisma
- **Auth**: NextAuth.js v5
- **File Storage**: Cloudinary
- **Rich Text**: Tiptap
- **Page Flip**: react-pageflip

## Инсталация

### 1. Клониране на проекта

```bash
git clone <repo-url>
cd website
npm install
```

### 2. Конфигуриране на средата

Създайте `.env` файл по примера на `.env.example`:

```env
# Database (Neon PostgreSQL)
DATABASE_URL="postgresql://username:password@host/database?sslmode=require"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# Cloudinary
CLOUDINARY_CLOUD_NAME="your-cloud-name"
CLOUDINARY_API_KEY="your-api-key"
CLOUDINARY_API_SECRET="your-api-secret"
```

### 3. Настройка на базата данни

```bash
# Push schema към базата
npm run db:push

# Създаване на начален админ акаунт
npm run db:seed
```

Това ще създаде администраторски акаунт:
- **Email**: admin@suvet.bg
- **Password**: admin123

⚠️ **Важно**: Сменете паролата след първия вход!

### 4. Стартиране

```bash
# Development
npm run dev

# Production build
npm run build
npm start
```

## Външни услуги

### Neon PostgreSQL
1. Регистрирайте се на [neon.tech](https://neon.tech)
2. Създайте нов проект
3. Копирайте connection string-а в `DATABASE_URL`

### Cloudinary
1. Регистрирайте се на [cloudinary.com](https://cloudinary.com)
2. Вземете credentials от Dashboard
3. Добавете ги в `.env` файла

## Структура на проекта

```
website/
├── app/
│   ├── (public)/          # Публични страници
│   ├── admin/             # Админ панел
│   └── api/               # API routes
├── components/
│   ├── ui/                # shadcn/ui компоненти
│   ├── magazines/         # Компоненти за списания
│   ├── articles/          # Компоненти за статии
│   ├── admin/             # Админ компоненти
│   └── shared/            # Споделени компоненти
├── lib/                   # Utilities и конфигурации
├── prisma/                # Database schema
└── public/                # Static файлове
```

## Deployment

### Vercel (препоръчително)

1. Push проекта в GitHub
2. Импортирайте в [Vercel](https://vercel.com)
3. Добавете environment variables
4. Deploy!

### Други платформи

Проектът може да се deploy-не на всяка платформа, поддържаща Next.js.

## Лиценз

MIT License

---

Създаден с ❤️ за учениците
