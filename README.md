# MenuQR

Digital menu + POS platform for **restaurants, coffee bars, cafes, and bars**.

Register on mobile, build your menu, run POS, and print a branded QR code. Customers scan and see a clean mobile menu.

**This repo is separate from [Neza Market / Marketi-Juaj](https://github.com/AltinDemaj/Marketi-Juaj).**

## Features

- Mobile-first admin (register, menu, POS, QR, settings)
- Built-in POS — menu items sync automatically
- Branded QR codes with your logo in the center
- Clean public menus at `/coffee-bars/aurora` or short `/aurora`
- Food images, brand colors, order history

## Quick start

```bash
git clone https://github.com/AltinDemaj/MenuQR.git
cd MenuQR
npm install
cp .env.example .env
# Set AUTH_SECRET in .env to a long random string
npm run dev
```

Open http://localhost:3000

## Mobile testing (tunnel)

```bash
npm run dev:lan          # terminal 1
PORT=3000 npm run dev:tunnel   # terminal 2 — copy the trycloudflare.com URL to your phone
```

## Environment variables

| Variable | Description |
|----------|-------------|
| `AUTH_SECRET` | Secret for session cookies (required) |
| `NEXT_PUBLIC_APP_URL` | Public URL for QR links (e.g. `https://yourdomain.com`) |

## Tech stack

Next.js 15 · SQLite · Tailwind CSS · JWT sessions

## Collaborators

To add a collaborator (run as repo owner):

```bash
gh api -X PUT repos/AltinDemaj/MenuQR/collaborators/GITHUB_USERNAME -f permission=push
```

Or: GitHub → **Settings** → **Collaborators** → invite `dev.lorenttiku@gmail.com`
