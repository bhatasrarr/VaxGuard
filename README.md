# VaxGuard — Personal Immunization Vault

A glassmorphic, next-gen personal vaccination record organizer supporting both **Dark Glass Mode** and **Light Glass Mode**, built with React, Vite, Tailwind CSS v4, Recharts, Lucide React, and QRCode.

## Features

- **Glassmorphic Dual-Theme Design & 3D Icons**: Translucent `backdrop-blur-xl` cards over an ambient mesh backdrop, custom multi-gradient 3D SVG icons in the sidebar and KPI cards, staggered entrance animations, click-ripple buttons, and a persistent Sun/Moon theme switcher.
- **Analytics Hub**: Gradient welcome header, mesh-gradient KPI cards (`Total Vaccines`, `Fully Immunized`, `Upcoming Doses`), glowing **Immunization Status** Donut Chart, a 10-year **Vaccination Timeline** Recharts Area Chart (`2017–2026`), and a dynamic **Action Required** list computing next-due dates from previous dose timestamps.
- **Smart Vaccine Ledger**: Sortable (`Disease / Vaccine`, `Dose Number`, `Date Administered`, `Healthcare Provider`, `Status`) and filterable table with glowing status pills (`Protected`, `Due Soon`, `Overdue`) and a slide-over side-sheet displaying clinical details and attached document QR previews.
- **Secure Entry & Upload Module**: Validated 3-step stepper with a drag-and-drop scanner zone, simulated upload progress bar, SHA-256 checksum summary, and live image preview support.
- **Profile & Export Control**: Demographics management, Email/SMS notification toggles, and PDF Report / RFC-4180 CSV exports with loading spinners and toast notifications.

## Commands

```bash
npm install
npm run dev
npm test
npm run build
```
