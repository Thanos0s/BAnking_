# Vercel Deployment Guide

## Prerequisites
1. GitHub account
2. Vercel account (sign up at vercel.com)
3. Google Gemini API key
4. Firebase service account (optional, for Firestore)

## Step 1: Push to GitHub

```bash
# Initialize git if not already done
git init
git add .
git commit -m "Initial commit - Ready for Vercel"

# Create a new repository on GitHub, then:
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git branch -M main
git push -u origin main
```

## Step 2: Deploy to Vercel

### Option A: Via Vercel Dashboard (Recommended)
1. Go to https://vercel.com/new
2. Import your GitHub repository
3. Vercel will auto-detect the configuration from `vercel.json`
4. Add environment variables (see below)
5. Click "Deploy"

### Option B: Via Vercel CLI
```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# For production
vercel --prod
```

## Step 3: Configure Environment Variables

In Vercel Dashboard → Settings → Environment Variables, add:

### Required:
- `GEMINI_API_KEY` - Your Google Gemini API key
- `NODE_ENV` - Set to `production`

### Optional (for Firestore):
- `FIREBASE_SERVICE_ACCOUNT` - Your Firebase service account JSON (as a single-line string)

### Optional (for Blockchain):
- `ALCHEMY_API_KEY` - Your Alchemy API key
- `PRIVATE_KEY` - Ethereum wallet private key (for blockchain transactions)

## Step 4: Update API Endpoints

The frontend is already configured to use `/api/*` routes in production.

All backend endpoints are now available at:
- `https://your-app.vercel.app/api/health`
- `https://your-app.vercel.app/api/ingestTransaction`
- `https://your-app.vercel.app/api/scanCheque`
- etc.

## Available API Routes

✅ `/api/health` - Health check
✅ `/api/ingestTransaction` - Process transactions with fraud detection
✅ `/api/getTransactionHistory` - Get user transactions
✅ `/api/scanCheque` - OCR cheque scanning
✅ `/api/getUserProfile` - Get user profile
✅ `/api/approveBeneficiary` - Approve beneficiary with blockchain
✅ `/api/processPayment` - Process payment
✅ `/api/getAlerts` - Get user alerts
✅ `/api/getBeneficiaries` - Get beneficiaries list
✅ `/api/chatTransfer` - AI chat for international transfers

## Project Structure

```
├── Frontend/              # React app
│   ├── src/
│   ├── dist/             # Build output
│   └── vercel.json       # Frontend config
├── functions/
│   ├── api/              # Vercel serverless functions
│   │   ├── _shared.js    # Shared utilities
│   │   ├── health.js
│   │   ├── ingestTransaction.js
│   │   └── ...
│   └── utils/            # Business logic
└── vercel.json           # Root config
```

## Testing Deployment

After deployment:

1. Check health endpoint:
```bash
curl https://your-app.vercel.app/api/health
```

2. Test the frontend:
```
https://your-app.vercel.app/
```

## Troubleshooting

### Build Fails
- Check Vercel build logs
- Ensure all dependencies are in `package.json`
- Verify Node version compatibility

### API Errors
- Check Function logs in Vercel dashboard
- Verify environment variables are set
- Test endpoints individually

### CORS Issues
- CORS is handled in `_shared.js`
- All origins are allowed by default
- Customize in production if needed

## Local Development

Frontend:
```bash
cd Frontend
npm run dev
```

Backend:
```bash
cd functions
npm run dev
```

## Deployment Commands

```bash
# Deploy to preview
vercel

# Deploy to production
vercel --prod

# View logs
vercel logs

# List deployments
vercel ls
```

## Custom Domain (Optional)

1. Go to Vercel Dashboard → Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed
4. SSL is automatic

## Notes

- Vercel automatically rebuilds on git push
- Preview deployments for every branch/PR
- Serverless functions have 10s timeout on free tier
- 100GB bandwidth/month on free tier
- Upgrade to Pro for production apps

## Support

- Vercel Docs: https://vercel.com/docs
- Vercel Discord: https://vercel.com/discord
