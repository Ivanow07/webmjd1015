# 🚀 Deployment към Vercel

Този документ съдържа стъпки за deployment на проекта към Vercel.

## 📋 Предварителни изисквания

1. **Vercel акаунт** - [vercel.com](https://vercel.com)
2. **Neon PostgreSQL** - [neon.tech](https://neon.tech)
3. **Cloudinary акаунт** - [cloudinary.com](https://cloudinary.com)
4. **GitHub/GitLab/Bitbucket** - за Git repository

---

## 🔧 Стъпка 1: Настройка на Database (Neon)

1. Отидете на [neon.tech](https://neon.tech) и се регистрирайте/влезте
2. Създайте нов проект: **"OMS Website"** или подобно име
3. Изберете регион: **AWS Europe (Frankfurt)** или най-близък до вас
4. Копирайте Connection String (с `?sslmode=require` в края)
5. Запазете го за по-късно - ще ви трябва за Vercel

---

## 📦 Стъпка 2: Настройка на Cloudinary

1. Отидете на [cloudinary.com](https://cloudinary.com) и се регистрирайте/влезте
2. От Dashboard-a копирайте:
   - **Cloud Name**
   - **API Key**
   - **API Secret**
3. Запазете ги за по-късно

---

## 🌐 Стъпка 3: Push към Git Repository

```bash
# Ако още не е git repository
git init
git add .
git commit -m "Initial commit - Общински младежки съвет website"

# Създайте repository в GitHub/GitLab/Bitbucket
# След това:
git remote add origin YOUR_REPO_URL
git branch -M main
git push -u origin main
```

---

## 🚀 Стъпка 4: Deploy към Vercel

### 4.1. Import на проекта

1. Отидете на [vercel.com/new](https://vercel.com/new)
2. Изберете вашия Git provider (GitHub/GitLab/Bitbucket)
3. Изберете repository-то на проекта
4. Натиснете **"Import"**

### 4.2. Конфигуриране на Environment Variables

В секцията **"Environment Variables"** добавете:

```env
# Database
DATABASE_URL=postgresql://username:password@host/database?sslmode=require

# NextAuth
NEXTAUTH_URL=https://your-domain.vercel.app
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32

# Cloudinary
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

**⚠️ ВАЖНО:** За генериране на `NEXTAUTH_SECRET`:
```bash
openssl rand -base64 32
```

### 4.3. Deploy

1. Натиснете **"Deploy"**
2. Изчакайте build-а да приключи (2-3 минути)
3. ✅ Готово! Сайтът е live!

---

## 🗄️ Стъпка 5: Инициализиране на Database

След успешен deployment:

### 5.1. Push на Prisma schema

```bash
# Задайте DATABASE_URL в .env локално
DATABASE_URL="your-neon-connection-string"

# Push на schema
npx prisma db push

# Seed на начални данни (админ потребител)
npm run db:seed
```

### 5.2. Данни за вход в админ панела

**По подразбиране:**
- **Email:** `admin@suvet.bg`
- **Password:** `admin123`

**⚠️ ВАЖНО:** Сменете паролата веднага след първото влизане!

---

## ⚙️ Стъпка 6: Настройка на Cron Jobs (Опционално)

Vercel автоматично ще настрои cron job за автоматично архивиране на списания.

**Конфигурация (вече в `vercel.json`):**
```json
{
  "crons": [
    {
      "path": "/api/cron/archive",
      "schedule": "0 * * * *"
    }
  ]
}
```

Това ще извиква `/api/cron/archive` всеки час и ще архивира списанията, на които е настъпила дата на архивиране.

---

## 🔒 Стъпка 7: Security Checklist

- [ ] Променена парола на админ акаунта
- [ ] `NEXTAUTH_SECRET` е силен и уникален
- [ ] Database connection string е защитен
- [ ] Cloudinary credentials са защитени
- [ ] Премахнат е seed файла от production (ако е нужно)

---

## 📱 Стъпка 8: Custom Domain (Опционално)

1. Отидете в Project Settings → Domains
2. Добавете вашия custom domain
3. Следвайте инструкциите за DNS конфигурация
4. Изчакайте DNS propagation (до 24 часа)
5. Обновете `NEXTAUTH_URL` с новия domain

---

## 🔄 Стъпка 9: Continuous Deployment

Всяко push към `main` branch ще trigger-не автоматичен deployment:

```bash
git add .
git commit -m "Update feature"
git push origin main
```

Vercel автоматично ще:
1. Build-не проекта
2. Run Prisma generate
3. Deploy новата версия
4. Rollback при грешка

---

## 🐛 Troubleshooting

### Build Failed

**Проблем:** `prisma generate` fail
**Решение:** Уверете се че `DATABASE_URL` е зададен в Vercel environment variables

**Проблем:** TypeScript errors
**Решение:** Проверете локално с `npm run build`

### Runtime Errors

**Проблем:** 500 Internal Server Error
**Решение:** Проверете logs в Vercel dashboard → Functions → View logs

**Проблем:** Database connection failed
**Решение:** Проверете дали `DATABASE_URL` е правилен и дали Neon database-а е активен

### Cloudinary Upload Failed

**Проблем:** File upload не работи
**Решение:** Проверете Cloudinary credentials в Vercel environment variables

---

## 📊 Мониторинг

### Vercel Analytics

Vercel автоматично предоставя:
- Page views
- Response times
- Error rates
- Geographic distribution

### Database Monitoring

Neon dashboard предоставя:
- Query performance
- Connection pool usage
- Storage usage

---

## 🎉 Готово!

Вашият сайт е live на Vercel! 🚀

**Следващи стъпки:**
1. Споделете URL-а с екипа
2. Добавете първото списание
3. Създайте допълнителни admin акаунти
4. Настройте custom domain (ако имате)

**Полезни линкове:**
- Vercel Dashboard: https://vercel.com/dashboard
- Neon Dashboard: https://console.neon.tech
- Cloudinary Console: https://cloudinary.com/console

---

## 💡 Tips

- Използвайте Vercel Preview Deployments за тестване на нови features
- Настройте Git branch protection за `main` branch
- Редовно backup-вайте database-а (Neon има автоматични backups)
- Мониторирайте usage limits (Vercel/Neon/Cloudinary имат free tiers)
