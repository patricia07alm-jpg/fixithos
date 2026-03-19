# Deployment Guide - FixIt Hostel

## Overview
This guide explains how to deploy the FixIt Hostel frontend and backend together so they communicate properly.

## Architecture
```
Frontend (React + Vite)    →    Backend (Express.js)    →    Supabase Database
  :5173 (dev)              →       :3000                 →    Cloud
localhost:5173             →    localhost:3000
```

---

## Local Development Setup

### Backend (.env setup)
```
PORT=3000
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-app-password
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### Frontend (.env.local setup)
```
VITE_API_URL=http://localhost:3000/api
```

### Start both servers:
```bash
# Terminal 1: Backend
cd server
node server.js

# Terminal 2: Frontend
cd client
npm run dev
```

---

## Deployment to Production

### Step 1: Deploy Backend
Deploy to: Render, Railway, Heroku, AWS, or similar

**Set Production Environment Variables:**
```
NODE_ENV=production
PORT=3000 (or provider default)
FRONTEND_URL=https://your-frontend-domain.com
GMAIL_USER=your-email@gmail.com
GMAIL_APP_PASSWORD=your-app-password
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

**Backend URL:** `https://your-backend-domain.com`

### Step 2: Deploy Frontend
Deploy to: Vercel, Netlify, GitHub Pages, or similar

**Set Production Build Variables:**
Create in your deployment platform's environment settings:
```
VITE_API_URL=https://your-backend-domain.com/api
```

### Step 3: Update Frontend Environment
Create `.env.production` in the `client/` folder:
```
VITE_API_URL=https://your-backend-domain.com/api
```

---

## Deployment Platforms

### Option 1: Vercel (Frontend) + Railway (Backend)
1. **Backend on Railway:**
   - Connect your GitHub repo
   - Set environment variables
   - Railway auto-deploys on push

2. **Frontend on Vercel:**
   - Connect your GitHub repo
   - Set `VITE_API_URL` to your Railway backend URL
   - Vercel auto-deploys on push

### Option 2: GitHub Pages (Frontend) + Heroku (Backend)
Similar setup but more manual configuration needed.

### Option 3: Docker (Both)
Create Docker containers for both services and deploy to any cloud provider.

---

## How They Connect

### Local Development
- Frontend (http://localhost:5173) calls Backend (http://localhost:3000/api)
- The `VITE_API_URL` env var tells frontend where to find backend
- Backend CORS allows both localhost and network IPs

### Production Deployment
- Frontend (https://your-frontend.com) calls Backend (https://your-backend.com/api)
- The `VITE_API_URL` production env var must match your backend URL
- Backend CORS must allow your production frontend domain
- Both must use HTTPS for security

---

## Verification Checklist

### Before Pushing to GitHub:
- [ ] `.env` files are in `.gitignore` (never commit secrets)
- [ ] `.env.example` files are in repo (template only)
- [ ] Both `package.json` files have all dependencies
- [ ] Frontend has build script: `npm run build`
- [ ] Backend has start script: `npm start`

### After Deployment:
- [ ] Backend is running at: `https://your-backend-domain.com`
- [ ] Frontend loads at: `https://your-frontend.com`
- [ ] API health check passes: `https://your-backend-domain.com/health`
- [ ] Registration works end-to-end
- [ ] OTP emails are sent successfully

---

## File Structure for GitHub

```
FixIt-Hostel/
├── client/                    # React Frontend
│   ├── .env.example          # Template (NO SECRETS)
│   ├── .env.local            # Local dev only (in .gitignore)
│   ├── .env.production       # Build variable templates
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│
├── server/                    # Express Backend
│   ├── .env.example          # Template (NO SECRETS)
│   ├── .env                  # Production env (in .gitignore)
│   ├── package.json
│   ├── server.js
│   └── routes/
│
├── .gitignore                # Should include: *.env, node_modules/
├── README.md                 # Project documentation
└── DEPLOYMENT.md             # This file
```

---

## Environment Variables Required

### Backend (.env)
- `PORT` - Server port
- `NODE_ENV` - "development" or "production"
- `FRONTEND_URL` - Frontend domain for CORS
- `GMAIL_USER` - Gmail sender email
- `GMAIL_APP_PASSWORD` - Gmail app password (NOT your Gmail password)
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_ANON_KEY` - Supabase anonymous key
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key

### Frontend Environment
- `VITE_API_URL` - Backend API URL (set in deployment platform)

---

## Troubleshooting

### "Failed to fetch" error
→ Frontend can't reach backend. Check:
- Backend is running
- `VITE_API_URL` points to correct backend URL
- Backend CORS allows frontend domain
- No HTTPS/HTTP mismatch

### CORS Error: "Not allowed by CORS"
→ Frontend domain not in backend `FRONTEND_URL`. Add it to:
- Backend `.env` file: `FRONTEND_URL=https://your-frontend.com`
- Restart backend

### OTP Emails Not Sending
→ Gmail credentials issue. Check:
- `GMAIL_USER` and `GMAIL_APP_PASSWORD` are correct
- Gmail 2FA is enabled
- App password was generated (not Gmail password)

### Build Fails on Deployment
→ Check:
- All `npm install` dependencies are in `package.json`
- No `.env` files committed (only `.env.example`)
- Build commands exist: `npm run build` (frontend), `npm start` (backend)

---

## Quick Start for GitHub Deployment

1. **Push to GitHub** (make sure `.gitignore` has `.env`)
2. **Deploy Backend** to Render/Railway:
   - Connect GitHub repo
   - Add environment variables
   - Get backend URL: `https://your-backend.render.com`

3. **Deploy Frontend** to Vercel:
   - Connect GitHub repo
   - Add env var: `VITE_API_URL=https://your-backend.render.com/api`
   - Deploy

4. **Test** the connection:
   - Open frontend URL
   - Try registering → should work!

---

**Questions?** Check backend logs for API errors, and frontend DevTools (F12) for client errors.
