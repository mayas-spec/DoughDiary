# 💸 DoughDiary

[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org)
[![Vite](https://img.shields.io/badge/Vite-5-646CFF?style=flat-square&logo=vite)](https://vitejs.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38BDF8?style=flat-square&logo=tailwindcss)](https://tailwindcss.com)
[![Zustand](https://img.shields.io/badge/Zustand-4-orange?style=flat-square)](https://zustand-demo.pmnd.rs)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=flat-square)](LICENSE)

**DoughDiary** is a strict personal budget tracker that automatically splits every income using the 50/30/20/10 rule — 50% Savings, 30% Needs, 20% Wants, and 10% Tithes. No fluff, no excuses. Every cedi is accounted for.

🔗 **Live Demo** — [doughdiary.netlify.app](https://doughdiary.netlify.app)

---

> 📸 Screenshot coming soon

---

## Features

- **🔐 PIN-protected Access** — SHA-256 hashed password via Web Crypto API; no plain-text secrets
- **💸 Strict Income Splitting** — Every income is automatically split: 50% Savings · 30% Needs · 20% Wants · 10% Tithes
- **🪣 4 Separate Buckets** — Balances tracked independently; expenses blocked if the chosen bucket has insufficient funds
- **📊 Visual Charts** — Recharts-powered pie chart (spending by category) and bar chart (bucket income vs spending), filterable by week / month / all time
- **🏆 Savings Milestones** — Track progress through 7 savings milestones (GHS 500 → GHS 10,000) with live progress bars and celebration toasts
- **📋 Full Transaction History** — All income and expenses with search, filter by type, and delete with automatic bucket reversal
- **🤖 Weekly Coach Summary** — Auto-generated financial analysis with personalized commentary based on your spending patterns
- **📱 PWA / Installable** — Works offline, installable on iOS (Safari) and Android (Chrome) as a home screen app

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Build Tool | Vite 5 |
| UI Framework | React 18 + TypeScript 5 |
| Styling | Tailwind CSS v3 (dark theme, custom design system) |
| State Management | Zustand 4 with `persist` middleware (localStorage) |
| Routing | React Router v6 (HashRouter for GitHub Pages) |
| Charts | Recharts 2 |
| Date Utilities | date-fns 3 |
| Conditionals | clsx |
| Auth | Web Crypto API (SHA-256) — no backend |

---

## Getting Started

```bash
# 1. Clone the repository
git clone https://github.com/yourusername/doughdiary.git
cd doughdiary

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
npm run preview
```

---

## Project Structure

```
DoughDiary/
├── index.html                  ← Vite entry point
├── package.json
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
├── postcss.config.js
├── public/
│   └── manifest.json           ← PWA manifest
└── src/
    ├── main.tsx                 ← React root
    ├── App.tsx                  ← Router + auth gate
    ├── index.css                ← Tailwind + custom styles
    ├── types/index.ts           ← TypeScript types
    ├── lib/
    │   ├── auth.ts              ← hashPassword, verifyPassword
    │   ├── budget.ts            ← splitIncome, presets, milestones
    │   └── formatters.ts        ← fmt (GHS), date utilities
    ├── store/
    │   ├── useAppStore.ts       ← Transactions + buckets (persisted)
    │   └── useAuthStore.ts      ← Auth state (persisted)
    ├── hooks/
    │   ├── useToast.ts          ← Toast state management
    │   └── useBudgetStats.ts    ← Derived financial statistics
    ├── context/
    │   └── ToastContext.tsx     ← Toast provider
    ├── components/
    │   ├── auth/LoginScreen.tsx
    │   ├── layout/
    │   │   ├── Layout.tsx
    │   │   ├── Header.tsx
    │   │   └── Nav.tsx
    │   └── ui/
    │       ├── BucketCard.tsx
    │       ├── StatCard.tsx
    │       ├── Modal.tsx
    │       ├── Toast.tsx
    │       ├── SplitPreview.tsx
    │       ├── ProgressBar.tsx
    │       ├── EmptyState.tsx
    │       └── TransactionItem.tsx
    └── pages/
        ├── Dashboard.tsx        ← Buckets + stats + recent activity
        ├── Income.tsx           ← Log income with split preview
        ├── Expense.tsx          ← Log expense with bucket enforcement
        ├── Summary.tsx          ← Weekly coach analysis
        ├── Charts.tsx           ← Pie + bar charts with period filter
        ├── Savings.tsx          ← Savings balance + milestones
        ├── History.tsx          ← All transactions + delete
        └── Settings.tsx         ← Password change + logout + PWA install
```

---

## Color Design System

| Token | Hex | Usage |
|-------|-----|-------|
| `savings` | `#00e5a0` | Savings bucket, success states, CTAs |
| `needs` | `#5b9cf6` | Needs bucket |
| `wants` | `#f97316` | Wants bucket, warning states |
| `tithes` | `#a78bfa` | Tithes bucket |
| `danger` | `#ff4d6d` | Errors, destructive actions |
| `bg` | `#0d0d14` | App background |
| `surface` | `#16161f` | Card backgrounds |
| `surface2` | `#1e1e2e` | Input backgrounds, secondary surfaces |
| `border` | `#2a2a3d` | Borders |
| `muted` | `#6b6b8a` | Muted text, labels |

---

## Split Rule

Every income logged is automatically split:

| Bucket | Percentage | Purpose |
|--------|-----------|---------|
| 💎 Savings | 50% | Long-term wealth building |
| 🏠 Needs | 30% | Essential living expenses |
| 🎯 Wants | 20% | Discretionary spending |
| 🙏 Tithes | 10% | Giving / charitable contributions |

Expenses are **blocked** if the target bucket has insufficient funds — no exceptions.

---

## Savings Milestones

GHS 500 → GHS 1,000 → GHS 2,000 → GHS 3,000 → GHS 5,000 → GHS 7,500 → GHS 10,000

---

## License

MIT © 2024
