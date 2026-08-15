<div align="center">

# 📚 LitLab V4.5

### The freemium evolution of the multimedia literature hub

LitLab connects physical books to student-created podcasts, videos, games, infographics, and other digital learning materials — now with a subscription model for creators.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth_%7C_DB_%7C_Storage-3FCF8E?logo=supabase&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-payments-635BFF?logo=stripe&logoColor=white)
![next-intl](https://img.shields.io/badge/i18n-4_languages-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

</div>

---

## 🚀 What changed in V4.5?

V4.5 turns LitLab from a multimedia library prototype into a **freemium product model**.

The core experience remains the same: connect books to rich digital content through QR codes. The new version adds subscription tiers, upload limits, premium access logic, and payment infrastructure.

## 💎 Freemium model

| Free / Student | Premium / Creator |
|---|---|
| Access the LitLab experience | Access the LitLab experience |
| Upload up to **1 book** | **Unlimited** book uploads |
| Standard QR access | Unblurred high-resolution QR codes |
| No paid subscription | Managed through Stripe |

## ✨ Features

- 💳 **Stripe subscriptions**
- 🧱 **Freemium access gates**
- 🔐 **Supabase authentication**
- 🛡 **Row Level Security**
- 🗄 **Supabase database & media storage**
- 🔗 **QR-linked physical books**
- 🌍 **English, Russian, Romanian & French**
- 🎨 **Bold brutalist UI**
- 📱 Responsive full-stack web experience

## 🛠 Tech stack

| Area | Technology |
|---|---|
| Framework | Next.js 16 / App Router |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Database | Supabase PostgreSQL |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| Payments | Stripe |
| Internationalization | `next-intl` |

## 🚀 Local setup

```bash
git clone https://github.com/xondell/LitLabV4.5.git
cd LitLabV4.5
npm install
```

Create `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-project-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Stripe
STRIPE_SECRET_KEY=your-stripe-secret-key
STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret
STRIPE_PREMIUM_PRICE_ID=your-stripe-price-id

# Application
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Run:

```bash
npm run dev
```

## 🗄 Supabase setup

Run:

```text
supabase/migrations/001_freemium.sql
```

in the Supabase SQL Editor.

The migration sets up the freemium data model, functions, triggers, and RLS policies.

Create two public Storage buckets:

```text
covers
lab-materials
```

## 🧩 Product flow

```mermaid
flowchart TD
    U[User] --> A[Supabase Auth]
    A --> T{Account tier}
    T -->|Student / Free| F[1-book upload limit]
    T -->|Creator / Premium| P[Unlimited uploads]
    P --> S[Stripe subscription]
    F --> L[LitLab content]
    P --> L
    L --> Q[QR-linked book experience]
```

## 🔐 Security note

`SUPABASE_SERVICE_ROLE_KEY`, Stripe secret keys, and webhook secrets are server-side credentials. They must never be exposed through `NEXT_PUBLIC_*` variables or committed to Git.

---

<div align="center">

**LitLab V4.5 — from a school literature lab to a subscription-ready platform.**

</div>
