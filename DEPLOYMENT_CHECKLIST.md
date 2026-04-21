# Vercel Deployment Checklist ✅

## Pre-Deployment

- [ ] All code committed to Git
- [ ] `.gitignore` excludes sensitive files
- [ ] Environment variables documented
- [ ] API endpoints tested locally
- [ ] Frontend builds successfully (`cd Frontend && npm run build`)

## GitHub Setup

- [ ] Create GitHub repository
- [ ] Push code to GitHub:
  ```bash
  git init
  git add .
  git commit -m "Ready for Vercel deployment"
  git branch -M main
  git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
  git push -u origin main
  ```

## Vercel Setup

- [ ] Sign up/login at https://vercel.com
- [ ] Click "New Project"
- [ ] Import your GitHub repository
- [ ] Vercel auto-detects configuration from `vercel.json`

## Environment Variables

Add these in Vercel Dashboard → Settings → Environment Variables:

### Required ✅
- [ ] `GEMINI_API_KEY` - Get from https://aistudio.google.com/app/apikey
- [ ] `NODE_ENV` = `production`

### Optional (Blockchain) 🔗
- [ ] `ALCHEMY_API_KEY` - Get from https://www.alchemy.com/
- [ ] `PRIVATE_KEY` - Ethereum wallet private key (without 0x prefix)

### Optional (Firebase) 🔥
- [ ] `FIREBASE_SERVICE_ACCOUNT` - Firebase service account JSON (single line)
  - Get from Firebase Console → Project Settings → Service Accounts
  - Download JSON, then minify to single line

## Deploy

- [ ] Click "Deploy" in Vercel
- [ ] Wait for build to complete (~2-3 minutes)
- [ ] Check deployment URL

## Post-Deployment Testing

Test these endpoints (replace `your-app.vercel.app` with your actual URL):

- [ ] Health check: `https://your-app.vercel.app/api/health`
- [ ] Frontend loads: `https://your-app.vercel.app/`
- [ ] Navigation works
- [ ] Test a transaction (Dashboard page)
- [ ] Test cheque scan (if you have Gemini API key)

## Verification Commands

```bash
# Test health endpoint
curl https://your-app.vercel.app/api/health

# Test with browser
open https://your-app.vercel.app
```

## Common Issues & Fixes

### Build Fails
- Check Vercel build logs
- Ensure `Frontend/package.json` has all dependencies
- Verify Node version (should be 18+)

### API Returns 500
- Check Function logs in Vercel dashboard
- Verify environment variables are set correctly
- Check if Gemini API key is valid

### CORS Errors
- Already handled in `_shared.js`
- If issues persist, check browser console

### Frontend Shows Blank Page
- Check browser console for errors
- Verify build output in Vercel logs
- Check if routes are configured correctly

## Production Optimizations

- [ ] Add custom domain (optional)
- [ ] Enable Vercel Analytics
- [ ] Set up monitoring/alerts
- [ ] Configure caching headers
- [ ] Add rate limiting (if needed)

## Continuous Deployment

Once set up, Vercel automatically:
- ✅ Rebuilds on every `git push`
- ✅ Creates preview deployments for PRs
- ✅ Promotes to production on merge to main

## Rollback

If something goes wrong:
1. Go to Vercel Dashboard → Deployments
2. Find previous working deployment
3. Click "..." → "Promote to Production"

## Support Resources

- Vercel Docs: https://vercel.com/docs
- Vercel Discord: https://vercel.com/discord
- GitHub Issues: Create issue in your repo

---

## Quick Deploy (TL;DR)

```bash
# 1. Push to GitHub
git init && git add . && git commit -m "Deploy"
git remote add origin YOUR_GITHUB_URL
git push -u origin main

# 2. Go to vercel.com/new
# 3. Import repository
# 4. Add GEMINI_API_KEY environment variable
# 5. Click Deploy
# 6. Done! 🎉
```

Your app will be live at: `https://your-project-name.vercel.app`
