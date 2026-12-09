# 🎬 CineFlix AI

A Netflix-inspired movie and TV show streaming recommendation platform powered by **TMDB API** catalog data and a **hybrid AI recommendation engine**.

## ✨ Features

### 🏠 Pre-Login & Signed-In Experience
- **Pre-Login Landing Page**:
  - Full-screen tilted poster collage hero with email signup flow
  - Ranked **Trending Now** (1–10) portrait poster carousel powered by TMDB
  - **More reasons to join** feature cards
  - Expandable **Frequently Asked Questions** accordion and dark footer with language selector
- **Signed-In Netflix-Style Homepage**:
  - Fixed navigation bar (`Home`, `Shows`, `Movies`, `New & Popular`, `My List`, `Browse by Languages`, Search, Notifications, `Children` mode toggle, Profile menu)
  - Cinematic Hero Banner with muted, looping inline **YouTube background trailers**, TMDB title logos, metadata, **Play**, and **More Info** modal
  - Horizontally scrollable landscape carousels (**Gems for You**, **Continue Watching**, **Anime for Beginners**, **Critically Acclaimed Bingeworthy TV Shows**, **Trending Now**, **Popular Movies**, **Top 10 in India**, **Because You Watched...**, **Recently Added**, **My List**)

### 🔐 Authentication & User Features
- Signup / Login / Logout with JWT + httpOnly Refresh Token rotation
- Forgot Password & Email Verification flows
- Protected routes, Watchlist (**My List**), Watch History, Reviews, and 1–10 Ratings
- Avatar upload and customizable favorite genres

### 🤖 Hybrid AI Recommendation Engine
```
Score = 0.4 × Genre Similarity + 0.3 × Watch History + 0.2 × User Ratings + 0.1 × Global Popularity
```
- Content-Based Filtering (Jaccard genre similarity)
- Collaborative Filtering (Cosine similarity across user ratings)
- Time-decayed Trending scoring
- Personalized **Gems for You** feed and **Similar Movies** suggestions

### 🎞️ Live TMDB Catalog Sync
- Syncs trending movies, popular movies, top-rated TV shows, anime, regional trending titles, kids/family content, official YouTube trailer keys, title logos, cast, and maturity ratings directly from **The Movie Database (TMDB)** API.

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 19 + Vite, Tailwind CSS v4, Framer Motion, TanStack Query, Zustand |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB + Mongoose |
| **Movie Data** | TMDB API v3/v4 + YouTube Embeds |
| **Auth & Security** | JWT, bcryptjs, Helmet, CORS, Rate Limiting, Express Validator |
| **Caching** | Node-Cache |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB (local or MongoDB Atlas)
- A [TMDB API Key or Read Access Token](https://www.themoviedb.org/settings/api)

### 1. Clone & Install

```bash
git clone <repo-url>
cd netflix-style-recommender
npm run install:all
```

### 2. Configure Environment Variables

Copy `server/.env.example` to `server/.env` and fill in your credentials:

```bash
cp server/.env.example server/.env
```

Required variables in `server/.env`:
- `MONGODB_URI` — your MongoDB connection string
- `JWT_SECRET` & `JWT_REFRESH_SECRET` — secure random secrets
- `TMDB_API_KEY` — your TMDB v3 API key or v4 Read Access Token
- `CLIENT_URL` — `http://localhost:5173` (for local development)

*(Optional)* Copy `client/.env.example` to `client/.env` if deploying the frontend separately from the backend.

### 3. Sync TMDB Catalog (Optional)

Starting the server automatically syncs movies and TV shows from TMDB if the database is empty or stale. To manually force a fresh TMDB sync:

```bash
npm run seed
```

### 4. Run Development Servers

Start the backend (`http://localhost:5000`) and frontend (`http://localhost:5173`) in separate terminals (or install root `devDependencies` with `npm install` at the root and run `npm run dev`):

```bash
npm run dev:server
npm run dev:client
```

## 📁 Project Structure

```
├── client/                    # React + Vite Frontend
│   ├── src/
│   │   ├── api/              # Axios instance + token refresh interceptors
│   │   ├── assets/           # Collage & static visual assets
│   │   ├── components/
│   │   │   ├── landing/      # TrendingCarousel, MoreReasonsSection, FaqSection
│   │   │   └── ui/           # Navbar, HeroSection, MovieRow, MovieCard, MovieDetailsModal, Footer
│   │   ├── hooks/            # TanStack Query hooks & useDebounce
│   │   ├── layouts/          # MainLayout
│   │   ├── pages/            # Landing, Home, Movies, TVShows, Details, Search, Watchlist, Profile, Settings, Auth
│   │   └── store/            # Zustand stores (authStore, uiStore)
│   └── .env.example
│
├── server/                    # Express.js Backend
│   ├── config/               # MongoDB connection
│   ├── controllers/          # Auth, User, Movie, Review, Recommendation, Upload
│   ├── middleware/           # Auth, Validation, Multer upload
│   ├── models/               # User, Movie, Review (Mongoose)
│   ├── routes/               # Express API routes
│   ├── services/             # tmdbService, recommendationService
│   ├── seeders/              # TMDB catalog sync entrypoint
│   ├── utils/                # Nodemailer email templates
│   ├── .env.example
│   ├── render.yaml           # Render Blueprint
│   └── server.js             # Entry point
│
├── .gitignore
└── package.json
```

## 🚀 Deployment (Backend on Render + Frontend on Vercel)

### 1. Deploy Backend on Render
1. Push this repository to GitHub.
2. In Render, click **New + -> Blueprint** and set the Blueprint Path to `server/render.yaml`, or create a **Web Service** with:
   - **Root Directory**: `server`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Health Check Path**: `/api/health`
3. Set these **Environment Variables** on Render:
   - `NODE_ENV=production`
   - `MONGODB_URI=<your MongoDB Atlas connection string>`
   - `TMDB_API_KEY=<your TMDB API key or Read Access Token>`
   - `JWT_SECRET=<strong random secret>`
   - `JWT_REFRESH_SECRET=<strong random secret>`
   - `CLIENT_URL=https://<your-vercel-app>.vercel.app` (comma-separated if multiple origins)
4. Copy your deployed Render URL (e.g., `https://cineflix-ai-api.onrender.com`).

### 2. Deploy Frontend on Vercel
1. In Vercel, click **Add New -> Project** and import your GitHub repo.
2. Set **Root Directory** to `client` (Framework Preset: **Vite**).
3. Add **Environment Variable**:
   - `VITE_API_URL=https://<your-render-service>.onrender.com/api`
4. Deploy. Once live, ensure `CLIENT_URL` on Render matches your exact Vercel URL so CORS and cross-origin refresh cookies work.

## 📄 License

MIT
