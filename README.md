# SkillSwap (Roll No: 06)

A peer-to-peer student skill exchange web application built with React, TypeScript, and Vite. Students trade 30- and 60-minute tutoring sessions using time credits instead of money, with no sign-in required.

## Modules

1. **Skill Marketplace** — 14 sample peer offers, combined search (skill title or mentor name), category & level filters, credit-cost & rating sorting, `Fully Booked` badges, and self-offer protection.
2. **Credit Wallet** — Real-time balance reconciled directly from `10 starting credits + ledger transactions`, with an immutable transaction ledger (`BOOKING_DEDUCTION`, `CANCELLATION_REFUND`, `MENTOR_EARNING`).
3. **Session Booking** — Enforces single-learner slots, real-time past-slot rejection, max 3 active bookings, overlap detection, self-booking prevention, and balance checks; generates unique booking IDs (`BK-...`).
4. **My Sessions** — Manage learner bookings, apply time-based cancellation refunds (`>= 2h`: 100%, `< 2h`: 50% rounded down) with slot reopening, and submit one 1–5 rating per completed session.
5. **Mentor Desk** — Validated offer creation form with multi-slot scheduling, incoming bookings sorted by start time, and post-start completion payouts.

## Local Development & Tests

```bash
npm install
npm test      # Run Vitest business-rule test suite
npm run dev   # Start local dev server
npm run build # Type-check and build static dist/
```

## Deploy to a Public Link (No Sign-In Required)

SkillSwap builds to a static single-page app in `dist/` (with `vercel.json` SPA rewrites included).

- **Vercel:** `npx vercel --prod` (or import the repo in Vercel; Framework Preset: `Vite`, Build Command: `npm run build`, Output Directory: `dist`). Ensure Deployment Protection is disabled if you want a public link without sign-in.
- **Netlify:** `npx netlify-cli deploy --prod --dir=dist`
