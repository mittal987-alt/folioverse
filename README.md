# FolioVerse

FolioVerse is a full-stack developer portfolio platform for creating, managing, previewing, and publishing personal portfolios. It includes a Next.js dashboard, an Express API, PostgreSQL with Prisma, public portfolio pages, optional 2D and 3D themes, and tools for resumes, analytics, QR codes, AI assistance, and portfolio discovery.

## Features

- User registration and sign-in with cookies, refresh tokens, magic-link email, and optional Google OAuth
- Profile, project, skill, education, experience, social-link, testimonial, and contact management
- Published public portfolio pages at `/u/:username`
- Searchable community portfolio explorer
- Multiple 2D themes and an interactive React Three Fiber developer workspace
- Private PDF resume upload and parsing with optional OCR
- Optional AI-powered resume and portfolio suggestions
- Portfolio QR codes and consent-based analytics
- Open Graph images, sitemap, and robots metadata

## Tech Stack

### Frontend

- Next.js 16 App Router
- React 19
- TypeScript
- Material UI and Tailwind CSS
- React Hook Form and Zod
- React Three Fiber and Drei
- Framer Motion

### Backend

- Node.js
- Express 5
- TypeScript
- Prisma 7
- PostgreSQL
- JWT, bcrypt, cookie-parser, Helmet, CORS, Multer
- Nodemailer

## Project Structure

```text
folioverse/
├── frontend/   # Next.js web application
├── backend/    # Express API and Prisma data layer
└── README.md
```

## Prerequisites

- Node.js 20 or newer
- npm
- PostgreSQL

## Setup

### 1. Configure PostgreSQL

Create a PostgreSQL database for the application. The default example uses `folioverse`.

```sql
CREATE DATABASE folioverse;
```

### 2. Configure the backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate deploy
```

On Windows PowerShell, copy the example manually if `cp` is unavailable:

```powershell
Copy-Item .env.example .env
```

Update `backend/.env`, especially:

```dotenv
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/folioverse?schema=public"
FRONTEND_URL="http://localhost:3000"
JWT_ACCESS_SECRET="replace-with-a-random-secret-at-least-32-characters"
JWT_REFRESH_SECRET="replace-with-a-different-random-secret-at-least-32-characters"
```

Start the API:

```bash
npm run dev
```

The API runs at `http://localhost:5000/api` by default.

### 3. Configure the frontend

Open another terminal:

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

The frontend runs at `http://localhost:3000`.

## Environment Variables

### Frontend

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Backend API base URL |
| `NEXT_PUBLIC_SITE_URL` | Public frontend origin |

### Backend

| Variable | Purpose |
| --- | --- |
| `PORT` | API port |
| `DATABASE_URL` | PostgreSQL connection string |
| `FRONTEND_URL` | Allowed frontend CORS origin |
| `JWT_ACCESS_SECRET` | Access-token signing secret |
| `JWT_REFRESH_SECRET` | Refresh-token signing secret |
| `JWT_ACCESS_EXPIRES_IN` | Access-token lifetime |
| `JWT_REFRESH_EXPIRES_IN` | Refresh-token lifetime |
| `BCRYPT_SALT_ROUNDS` | Password hashing cost |
| `AI_PROVIDER`, `AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL` | Optional AI provider configuration |
| `RESUME_STORAGE_DIR` | Private resume storage directory |
| `RESUME_MAX_FILE_BYTES` | Maximum resume upload size |
| `RESUME_OCR_URL`, `RESUME_OCR_API_KEY` | Optional private OCR service |
| `ANALYTICS_HASH_SECRET` | Optional analytics identifier hash secret |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, `SMTP_FROM` | Optional magic-link email settings |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL` | Optional Google OAuth settings |

AI is disabled by default. Resume PDF files are stored outside the public web root.

## Database Commands

Run these commands from `backend/`:

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
npm run db:studio
```

For an existing deployed database, review and apply migrations with:

```bash
npx prisma migrate deploy
```

## Available Scripts

### Backend

```bash
npm run dev
npm run build
npm start
npm test
```

### Frontend

```bash
npm run dev
npm run build
npm start
npm run lint
npm test
```

## Main Routes

| Route | Description |
| --- | --- |
| `/` | Landing page |
| `/register` | Create an account |
| `/login` | Sign in |
| `/explore` | Discover published portfolios |
| `/dashboard` | Portfolio dashboard |
| `/dashboard/profile` | Edit profile and public contact settings |
| `/dashboard/projects` | Manage projects |
| `/dashboard/education` | Manage education |
| `/dashboard/experience` | Manage experience |
| `/dashboard/themes` | Choose portfolio theme and publishing settings |
| `/dashboard/qr-code` | Generate and download a portfolio QR code |
| `/dashboard/resume` | Upload and review a private resume |
| `/dashboard/ai-assistant` | Get optional AI portfolio suggestions |
| `/dashboard/analytics` | View consent-based analytics |
| `/u/:username` | Public portfolio page |

## Production Build

Build and verify both applications:

```bash
cd backend
npm run build
npm test

cd ../frontend
npm run lint
npm run build
npm test
```

When deploying, set both applications to use the same public frontend and backend origins. Configure PostgreSQL migrations and all required secrets in the backend environment, and set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SITE_URL` in the frontend environment.
