This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## 2D Portfolio Engine

Public portfolios are served at `/u/[username]` and render only when the related
portfolio is published. Portfolio content is fetched from the backend's public
`GET /api/portfolio/:username` endpoint. Owner-only editing, publishing, and
preview data use the authenticated `/api/portfolio` endpoints.

The shared theme definitions live in `themes/portfolio-themes.ts`; the
Modern Developer, Minimal Professional, and Creative Developer themes present
the same profile data with different layouts and palettes. Dashboard previews
use the authenticated `GET /api/portfolio/preview` endpoint and are not exposed
to public visitors.

The `developer-workspace-3d` theme dynamically loads the React Three Fiber scene
only when selected on a public portfolio. Its laptop, bookshelf, education
frames, nameplate, experience photos, and contact card open panels backed by
that same public API response. Visitors can switch to the 2D portfolio if
WebGL is unavailable. The room uses original procedural geometry; asset
provenance is documented in `scenes/DeveloperWorkspace/ASSETS.md`.

Creators can opt in to sharing a separate public contact email from the profile
editor. The account sign-in email is never included in public portfolio data.
Apply reviewed Prisma migrations from `backend/` with
`npm exec prisma migrate deploy`.

Set `NEXT_PUBLIC_API_URL` to the backend API base URL and
`NEXT_PUBLIC_SITE_URL` to the deployed frontend origin. The sitemap is generated
from published usernames via `GET /api/portfolio/published`; dashboard and
authentication pages are excluded from crawling.

## Validation

From `frontend/`, run `npm run lint` and `npm run build`. From `backend/`, run
`npm run build` and `npm test`.

## AI, Resume, QR, and Analytics

The dashboard includes private PDF resume upload/review at `/dashboard/resume`,
AI suggestions at `/dashboard/ai-assistant`, QR downloads at
`/dashboard/qr-code`, and consent-based analytics at `/dashboard/analytics`.
Resume parsing and AI suggestions require the optional provider configuration
in `backend/.env`; AI is disabled by default. OCR can be enabled with a
configured private OCR endpoint. Uploaded PDFs are stored outside the public
web root and are never exposed as portfolio resume links.

Analytics are collected only after visitor opt-in. The API stores a keyed hash
of a random browser-generated ID, broad referrer/device categories, and event
timestamps; it does not persist raw IP addresses or user-agent strings. Unique
visitor totals are approximate and limited to browsers that consented.

Apply the Phase 5 migration from `backend/` with `npm exec prisma migrate deploy`
after reviewing the migration and configuring PostgreSQL. To validate without
changing the database, run `npm exec prisma validate`, `npm run build`, and
`npm test`. Frontend checks are `npm run lint` and `npm run build`.
