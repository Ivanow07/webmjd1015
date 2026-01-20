# 🌐 Netlify Deployment - Quick Guide

## Settings for Netlify Dashboard

When deploying to Netlify, use these exact settings:

### Build Settings

| Setting | Value |
|---------|-------|
| **Runtime** | Node.js 20.x |
| **Base directory** | `/` (leave as root) |
| **Build command** | `npm run build` |
| **Publish directory** | `.next` |
| **Functions directory** | `netlify/functions` |
| **Package directory** | Not set |

### Build Environment Variables

Add these in **Site settings → Environment variables**:

```
DATABASE_URL=postgresql://username:password@host/database?sslmode=require
NEXTAUTH_URL=https://your-site.netlify.app
NEXTAUTH_SECRET=your-secret-here
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
NODE_VERSION=20
```

### Essential Next.js Plugin

**IMPORTANT:** Install the Essential Next.js plugin:

1. Go to **Site settings → Build & deploy → Build plugins**
2. Click **Install a plugin**
3. Search for **"Essential Next.js"**
4. Click **Install**

Or the plugin is already configured in `netlify.toml` and will be installed automatically.

---

## Step-by-Step Deployment

### 1. Prepare Your Repository

```bash
# Commit all changes
git add .
git commit -m "Add Netlify configuration"
git push origin main
```

### 2. Import to Netlify

1. Go to [app.netlify.com/start](https://app.netlify.com/start)
2. Click **"Import from Git"**
3. Choose your Git provider (GitHub/GitLab/Bitbucket)
4. Select your repository
5. Netlify will auto-detect the configuration from `netlify.toml`

### 3. Configure Environment Variables

Before deploying, add all environment variables:

1. Go to **Site settings → Environment variables**
2. Click **Add a variable** for each:
   - `DATABASE_URL` - Your Neon PostgreSQL connection string
   - `NEXTAUTH_URL` - Your Netlify site URL (e.g., `https://your-site.netlify.app`)
   - `NEXTAUTH_SECRET` - Generate with: `openssl rand -base64 32`
   - `CLOUDINARY_CLOUD_NAME` - From Cloudinary dashboard
   - `CLOUDINARY_API_KEY` - From Cloudinary dashboard
   - `CLOUDINARY_API_SECRET` - From Cloudinary dashboard

### 4. Deploy

1. Click **Deploy site**
2. Wait for build to complete (2-5 minutes)
3. ✅ Your site is live!

---

## Post-Deployment Setup

### Initialize Database

After first deployment, set up your database:

```bash
# Use your Neon connection string
export DATABASE_URL="postgresql://..."

# Push database schema
npx prisma db push

# Create admin user
npm run db:seed
```

**Default admin login:**
- Email: `admin@suvet.bg`
- Password: `admin123`

⚠️ **Change this password immediately!**

---

## Setting Up Cron Jobs (Magazine Auto-Archive)

Netlify doesn't support cron jobs from `vercel.json`. You need to set up Netlify Scheduled Functions:

### Option 1: Netlify Scheduled Functions (Recommended)

1. Install dependency:
```bash
npm install @netlify/functions
```

2. Create `netlify/functions/scheduled-archive.js`:
```javascript
const { schedule } = require('@netlify/functions');

const handler = async function(event, context) {
  try {
    const response = await fetch(`${process.env.URL}/api/cron/archive`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      }
    });
    
    return {
      statusCode: 200,
      body: JSON.stringify({ message: 'Archive job completed' })
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: error.message })
    };
  }
};

// Run every hour
module.exports.handler = schedule("0 * * * *", handler);
```

3. Deploy changes

### Option 2: External Cron Service

Use a service like:
- [cron-job.org](https://cron-job.org)
- [EasyCron](https://www.easycron.com)
- [UptimeRobot](https://uptimerobot.com) (with monitoring)

Set up to call: `https://your-site.netlify.app/api/cron/archive` every hour

---

## Troubleshooting

### Build Fails with Prisma Error

**Error:** `@prisma/client did not initialize yet`

**Solution:**
1. Make sure `DATABASE_URL` is set in environment variables
2. Check that `netlify.toml` includes Prisma in `external_node_modules`
3. Verify `postinstall` script in `package.json` runs `prisma generate`

### Images Don't Upload

**Error:** Cloudinary upload fails

**Solution:**
1. Verify all 3 Cloudinary variables are set correctly
2. Check Cloudinary dashboard for API limits
3. Ensure no typos in variable names

### API Routes Return 500

**Solution:**
1. Check function logs: **Site → Functions → View logs**
2. Verify database connection is working
3. Test API route locally first with `npm run build && npm start`

### Deploy Logs Show "Command failed"

**Solution:**
1. Test build locally: `npm run build`
2. Fix any TypeScript errors
3. Ensure all dependencies are in `package.json`
4. Clear Netlify cache: **Site settings → Build & deploy → Clear cache and retry deploy**

---

## Custom Domain

### Adding Your Domain

1. Go to **Site settings → Domain management**
2. Click **Add custom domain**
3. Enter your domain (e.g., `suvet.bg`)
4. Follow DNS configuration instructions

### DNS Configuration

Add these records to your domain:

**For root domain:**
```
Type: A
Name: @
Value: 75.2.60.5
```

**For www subdomain:**
```
Type: CNAME
Name: www
Value: your-site.netlify.app
```

### Update Environment Variables

After domain is active:
1. Go to **Site settings → Environment variables**
2. Update `NEXTAUTH_URL` to your custom domain
3. Redeploy the site

---

## Performance Tips

### Enable Netlify Features

1. **Asset Optimization**
   - Go to **Site settings → Build & deploy → Post processing**
   - Enable **Bundle CSS** and **Minify JS**

2. **Netlify CDN**
   - Already enabled by default
   - Serves static assets from edge locations

3. **Deploy Previews**
   - Enabled by default
   - Every PR gets a preview URL

### Monitor Performance

1. **Netlify Analytics** (paid)
   - Site settings → Analytics
   - Real user metrics

2. **Lighthouse Checks**
   ```bash
   npx lighthouse https://your-site.netlify.app
   ```

---

## Comparison: Netlify vs Vercel

| Feature | Netlify | Vercel |
|---------|---------|--------|
| Next.js Support | Good | Excellent (creators) |
| Build Time | ~3-5 min | ~2-3 min |
| Free Tier | 300 build mins/month | Unlimited builds |
| CDN | Excellent | Excellent |
| Cron Jobs | Manual setup | Built-in |
| Edge Functions | Yes | Yes |
| Best For | JAMstack apps | Next.js apps |

**Recommendation:** While Netlify works well, **Vercel is recommended** for this Next.js project for:
- Better Next.js optimization
- Built-in cron job support
- Faster builds
- Made by Next.js creators

---

## Need Help?

- **Netlify Docs:** [docs.netlify.com](https://docs.netlify.com)
- **Netlify Support:** [answers.netlify.com](https://answers.netlify.com)
- **Full hosting guide:** See `HOSTING.md` in project root

---

**Your site is now live on Netlify! 🎉**

Visit your site: `https://your-site.netlify.app`
Admin panel: `https://your-site.netlify.app/admin`
