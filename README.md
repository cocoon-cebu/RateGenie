# RateGenie — Full app (frontend + serverless backend)

This is a ready-to-deploy frontend + serverless backend version of RateGenie.
- Frontend: Vite + React (static build)
- Serverless backend: /api/scan and /api/suggest (works on Vercel, Netlify functions, or local)

Features:
- Scan market (simulated competitor discovery based on ZIP)
- Smart suggestion factoring occupancy, seasonality, and trend
- Open access frontend (no login)

Local dev:
1. Install Node.js 18+
2. npm install
3. npm run dev
4. Open http://localhost:5173

Deploy to Vercel (free):
1. Push repo to GitHub
2. Import project on Vercel (link GitHub)
3. Vercel will auto-detect and deploy (single repo)
4. You get frontend and serverless endpoints at your deployment URL:
   - GET /.  (frontend)
   - POST /api/scan
   - POST /api/suggest

Notes:
- This version uses simulated market data for free operation. If you want real scraping, we'll add a backend worker + Playwright and host it on Render (paid as needed).
