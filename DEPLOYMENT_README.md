# Deployment Guide for Admin Dashboard

## Overview
This guide will help you deploy your admin dashboard application using free hosting services: Vercel for the frontend and Railway for the PostgreSQL database.

## Prerequisites
- GitHub account
- Vercel account (free tier)
- Railway account (free tier)
- Git repository for your project

## Step 1: Set up Railway Database

1. Go to [Railway.app](https://railway.app) and sign up/login
2. Click "New Project" → "Provision PostgreSQL"
3. Wait for the database to be created
4. Go to the "Variables" tab in your Railway project
5. Copy the `DATABASE_URL` - you'll need this for Vercel

## Step 2: Deploy to Vercel

1. Go to [Vercel.com](https://vercel.com) and sign up/login
2. Click "New Project"
3. Import your GitHub repository
4. Configure the project:
   - **Framework Preset**: Next.js
   - **Root Directory**: Leave empty (root)
   - **Build Command**: `npm run build` (should be automatic)
   - **Output Directory**: `.next` (should be automatic)

5. Add Environment Variables:
   - `DATABASE_URL`: Paste the Railway DATABASE_URL
   - `NEXTAUTH_URL`: Your Vercel deployment URL (will be generated after first deploy)
   - `NEXTAUTH_SECRET`: Generate a random secret (you can use `openssl rand -base64 32`)

6. Click "Deploy"

## Step 3: Update Environment Variables

After the first deployment:
1. Go to your Vercel project dashboard
2. Navigate to Settings → Environment Variables
3. Update `NEXTAUTH_URL` with your actual Vercel domain (e.g., `https://your-project.vercel.app`)
4. Redeploy the project

## Step 4: Run Database Migrations

After deployment, you need to run Prisma migrations on Railway:

1. In Railway dashboard, go to your project
2. Click on the PostgreSQL service
3. Go to the "Connect" tab
4. Copy the connection command
5. Run the migration command in your local terminal:

```bash
# Generate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push

# Seed the database (optional)
npm run db:seed
```

## Step 5: Test Your Deployment

1. Visit your Vercel deployment URL
2. Try logging in with admin credentials
3. Test basic functionality

## Free Tier Limits

### Vercel Free Plan:
- 100GB bandwidth/month
- 100 deployments/month
- 1GB storage
- No custom domains (use .vercel.app)

### Railway Free Plan:
- 512MB RAM
- 1GB storage
- 1 database
- Sleeps after 7 days of inactivity

## Troubleshooting

### Database Connection Issues:
- Ensure DATABASE_URL is correctly set in Vercel
- Check Railway database is active (not sleeping)

### Build Failures:
- Check that all dependencies are in package.json
- Ensure Next.js version is compatible with Vercel

### Authentication Issues:
- Verify NEXTAUTH_URL matches your deployment URL exactly
- Ensure NEXTAUTH_SECRET is set

## Maintenance

- Railway databases sleep after 7 days - wake them by accessing your app
- Monitor usage in both Vercel and Railway dashboards
- Update environment variables if you change domains

## Cost Optimization

- Both services offer generous free tiers
- If you exceed limits, consider upgrading or optimizing your app
- Railway charges $5/month for persistent databases (no sleeping)

## Support

- Vercel Docs: https://vercel.com/docs
- Railway Docs: https://docs.railway.app
- Prisma Docs: https://www.prisma.io/docs