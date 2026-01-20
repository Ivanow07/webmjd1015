# 🚀 Multi-Platform Hosting Guide

This guide covers deployment to multiple hosting platforms: Vercel, Netlify, Render, Railway, and Docker-based platforms.

---

## 📋 Prerequisites for All Platforms

Before deploying, you need:

1. **Database**: Neon PostgreSQL - [neon.tech](https://neon.tech)
2. **File Storage**: Cloudinary - [cloudinary.com](https://cloudinary.com)
3. **Git Repository**: GitHub, GitLab, or Bitbucket

### Required Environment Variables

All platforms need these environment variables:

```env
DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=generate-with-openssl-rand-base64-32
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

**Generate NEXTAUTH_SECRET:**
```bash
openssl rand -base64 32
```

---

## 1. 🔺 Vercel (Recommended)

**Why Vercel?** Best Next.js support, automatic optimizations, built by Next.js creators.

### Quick Deploy

1. Push code to GitHub
2. Go to [vercel.com/new](https://vercel.com/new)
3. Import your repository
4. Add environment variables (see Prerequisites)
5. Click Deploy

### Configuration

Already configured in `vercel.json`:
- Automatic builds with `npm run build`
- Prisma generation on build
- Cron job for magazine archiving (hourly)
- Frankfurt region deployment

### Custom Domain

1. Project Settings → Domains
2. Add your domain
3. Configure DNS records
4. Update `NEXTAUTH_URL`

**Estimated Setup Time:** 5 minutes

---

## 2. 🌐 Netlify

**Why Netlify?** Great DX, preview deploys, built-in forms support.

### Quick Deploy

1. Push code to GitHub
2. Go to [app.netlify.com/start](https://app.netlify.com/start)
3. Import your repository
4. Configure build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `.next`
   - **Node version:** 20
5. Add environment variables
6. Click Deploy

### Configuration

Already configured in `netlify.toml`:
- Essential Next.js plugin
- Security headers
- API route handling
- Prisma support

### Important Notes

⚠️ **Cron Jobs:** Netlify doesn't support the cron job from `vercel.json`. You need to set up Netlify Scheduled Functions separately:

1. Create `netlify/functions/scheduled-archive.js`:
```javascript
const { schedule } = require('@netlify/functions');

const handler = async function(event, context) {
  // Call your archive API
  await fetch(`${process.env.URL}/api/cron/archive`, {
    method: 'POST',
    headers: { 'x-cron-secret': process.env.CRON_SECRET }
  });
  
  return {
    statusCode: 200
  };
};

module.exports.handler = schedule("0 * * * *", handler);
```

2. Install dependency:
```bash
npm install @netlify/functions
```

**Estimated Setup Time:** 10 minutes

---

## 3. 🎨 Render

**Why Render?** Simple pricing, free SSL, good for full-stack apps.

### Quick Deploy

1. Push code to GitHub
2. Go to [render.com/new](https://render.com/new)
3. Select "Web Service"
4. Connect your repository
5. Use these settings:
   - **Name:** suvet-website
   - **Runtime:** Node
   - **Build Command:** `npm install && npm run build`
   - **Start Command:** `npm start`
6. Add environment variables
7. Click Create Web Service

### Configuration

Already configured in `render.yaml`:
- Node 20 runtime
- Automatic health checks
- Auto-deploy on git push

### Cron Jobs on Render

1. Create a new "Cron Job" in Render dashboard
2. Use command: `curl https://your-app.onrender.com/api/cron/archive`
3. Schedule: `0 * * * *` (hourly)

**Estimated Setup Time:** 10 minutes

---

## 4. 🚂 Railway

**Why Railway?** Developer-friendly, excellent PostgreSQL integration, simple pricing.

### Quick Deploy

1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway auto-detects Next.js
5. Add environment variables in Variables tab
6. Deploy!

### Configuration

Already configured in `railway.json`:
- Nixpacks builder
- Automatic Prisma generation
- Restart policy

### Railway-Specific Features

- Can provision PostgreSQL directly (alternative to Neon)
- Built-in metrics and logging
- Automatic HTTPS

**Estimated Setup Time:** 5 minutes

---

## 5. 🐳 Docker / Self-Hosted

**Why Docker?** Full control, deploy anywhere (AWS, GCP, DigitalOcean, etc.)

### Build & Run

```bash
# Build image
docker build -t suvet-website .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL="your-connection-string" \
  -e NEXTAUTH_URL="https://your-domain.com" \
  -e NEXTAUTH_SECRET="your-secret" \
  -e CLOUDINARY_CLOUD_NAME="your-cloud-name" \
  -e CLOUDINARY_API_KEY="your-key" \
  -e CLOUDINARY_API_SECRET="your-secret" \
  suvet-website
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - NEXTAUTH_URL=${NEXTAUTH_URL}
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
      - CLOUDINARY_CLOUD_NAME=${CLOUDINARY_CLOUD_NAME}
      - CLOUDINARY_API_KEY=${CLOUDINARY_API_KEY}
      - CLOUDINARY_API_SECRET=${CLOUDINARY_API_SECRET}
    restart: unless-stopped
```

Run with:
```bash
docker-compose up -d
```

### Deployment Platforms Supporting Docker

- **AWS ECS/Fargate**
- **Google Cloud Run**
- **Azure Container Instances**
- **DigitalOcean App Platform**
- **Fly.io**
- **Heroku** (Container Registry)

**Estimated Setup Time:** 15-30 minutes (depending on platform)

---

## 6. ☁️ Other Platforms

### Cloudflare Pages

Not recommended - limited Next.js support for App Router and API routes.

### Heroku

1. Add `heroku/nodejs` buildpack
2. Set environment variables
3. Deploy from Git
4. Note: Requires paid dyno for always-on behavior

### DigitalOcean App Platform

1. Connect GitHub repository
2. Detected as Next.js automatically
3. Add environment variables
4. Deploy

---

## 📊 Platform Comparison

| Platform | Setup Difficulty | Next.js Support | Free Tier | Best For |
|----------|-----------------|-----------------|-----------|----------|
| **Vercel** | ⭐ Easiest | ⭐⭐⭐ Excellent | Yes | Next.js apps (recommended) |
| **Netlify** | ⭐ Easy | ⭐⭐ Good | Yes | JAMstack, static sites |
| **Render** | ⭐⭐ Medium | ⭐⭐ Good | Yes | Full-stack apps |
| **Railway** | ⭐ Easy | ⭐⭐ Good | Limited | Quick prototypes |
| **Docker** | ⭐⭐⭐ Advanced | ⭐⭐⭐ Full control | Depends | Self-hosting, enterprise |

---

## 🗄️ Database Setup (All Platforms)

### Using Neon PostgreSQL

1. Create account at [neon.tech](https://neon.tech)
2. Create new project
3. Copy connection string
4. Add to environment variables as `DATABASE_URL`

### Initialize Database

After first deployment:

```bash
# Set DATABASE_URL locally
export DATABASE_URL="your-connection-string"

# Push schema
npx prisma db push

# Create admin user
npm run db:seed
```

**Default admin credentials:**
- Email: `admin@suvet.bg`
- Password: `admin123`

⚠️ **Change password immediately after first login!**

---

## 🔐 Security Checklist

Before going live on any platform:

- [ ] Strong `NEXTAUTH_SECRET` generated
- [ ] All environment variables set
- [ ] Database connection secured with SSL
- [ ] Admin password changed
- [ ] `.env` files not committed to Git
- [ ] CORS policies configured (if needed)
- [ ] Rate limiting implemented (for production)

---

## 🐛 Troubleshooting

### Build Fails

**Error:** `Cannot find module '@prisma/client'`

**Solution:**
```bash
# Make sure postinstall script runs
npm install
# Or manually generate
npx prisma generate
```

**Error:** TypeScript compilation errors

**Solution:**
```bash
# Test build locally first
npm run build
```

### Runtime Errors

**Error:** 500 on API routes

**Solution:** Check platform logs for Prisma connection errors. Verify `DATABASE_URL` is correct.

**Error:** Image uploads fail

**Solution:** Verify all Cloudinary environment variables are set correctly.

### Database Connection

**Error:** Connection timeout

**Solution:**
- Ensure `?sslmode=require` is in connection string
- Check if database is in sleep mode (free tier limits)
- Verify firewall/security group settings

---

## 📱 Post-Deployment Steps

After deploying to any platform:

1. **Test the application**
   - Visit homepage
   - Try login at `/admin`
   - Test image upload
   - Create a magazine/article

2. **Set up monitoring**
   - Configure error tracking (Sentry, LogRocket)
   - Set up uptime monitoring
   - Enable platform analytics

3. **Configure custom domain** (optional)
   - Add domain to platform
   - Update DNS records
   - Update `NEXTAUTH_URL`
   - Wait for SSL certificate

4. **Schedule backups**
   - Database: Neon auto-backups
   - Images: Cloudinary has built-in storage
   - Code: GitHub repository

---

## 🎯 Recommended Approach

For this project, we recommend:

1. **Production:** Vercel (best Next.js integration)
2. **Staging:** Netlify (free preview deployments)
3. **Development:** Local Docker (testing production builds)

This gives you the best of all worlds:
- Fast, optimized production on Vercel
- Free staging environments on Netlify
- Ability to test in production-like environment locally

---

## 💡 Tips

- Use platform preview/branch deployments for testing
- Keep environment variables in a password manager
- Monitor usage to avoid surprise bills
- Set up proper git branch protection
- Use platform-specific features (Vercel Edge Functions, Netlify Forms, etc.)

---

## 📞 Need Help?

- **Vercel:** [vercel.com/docs](https://vercel.com/docs)
- **Netlify:** [docs.netlify.com](https://docs.netlify.com)
- **Render:** [render.com/docs](https://render.com/docs)
- **Railway:** [docs.railway.app](https://docs.railway.app)
- **Docker:** [docs.docker.com](https://docs.docker.com)

---

**Good luck with your deployment! 🚀**
