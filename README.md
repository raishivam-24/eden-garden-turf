# Eden Garden Turf — Next.js

A responsive two-page website for Eden Garden Turf, Bilaspur, Chhattisgarh.

## Features
- Cinematic procedural Three.js / React Three Fiber stadium homepage.
- Scroll-led sports and facility sections, responsive desktop/mobile navigation.
- Dedicated booking page with independently bookable Ground 1 and Ground 2.
- Server-side PostgreSQL booking persistence and concurrency-safe slot conflict checking.
- Booked slots appear unavailable for the same ground/date.
- WhatsApp booking details link for the customer/manager; optional WhatsApp Cloud API template notification.

## Local development
1. Install Node.js 20.9+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and set `DATABASE_URL` to PostgreSQL (Neon is suitable).
4. Run `npm run dev`.

The API creates its booking table automatically. Without `DATABASE_URL`, booking writes are disabled rather than falsely reporting a successful reservation.

## Production configuration
- Confirm operating hours and slot duration before accepting real bookings. Defaults in `.env.example` are provisional.
- Configure a production PostgreSQL database for shared availability across visitors and devices.
- Configure WhatsApp Cloud API credentials and an approved template for automatic notifications. Without these credentials, the app provides a prefilled WhatsApp message link.
- No prices, payment collection, opening hours, or actual availability have been invented.

## Deployment
Deploy on Vercel or another Node.js host and set the environment variables from `.env.example`. GitHub hosts the source code; it does not host the live Next.js server or PostgreSQL database.
