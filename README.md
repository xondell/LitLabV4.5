<div align="center">

# 📚 LitLab V4.5

### Freemium evolution of the QR-connected multimedia literature hub

LitLab links physical books to student-created podcasts, videos, games, infographics and other digital learning materials — with a freemium creator model layered on top.

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth_%7C_DB_%7C_Storage-3FCF8E?logo=supabase&logoColor=white)
![Stripe](https://img.shields.io/badge/Stripe-subscriptions-635BFF?logo=stripe&logoColor=white)
![next-intl](https://img.shields.io/badge/i18n-4_languages-2563EB)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)

</div>

---

## From V3.0 to V4.5

The core idea stays the same:

```text
Physical book → QR code → Digital book page → Student-created media
```

V4.5 adds a product/business layer:

- account tiers;
- upload limits;
- premium QR behavior;
- Stripe subscription infrastructure;
- updated Supabase functions, triggers and RLS.

## Freemium model

| Free / Student | Premium / Creator |
|---|---|
| Access LitLab content | Access LitLab content |
| Upload up to 1 book | Unlimited book uploads |
| Standard QR access | High-resolution / premium QR experience |
| No paid subscription | Stripe-managed subscription |

## Features

- 💳 Stripe subscriptions
- 🧱 freemium access gates
- 🔐 Supabase authentication
- 🛡 Row Level Security
- 🗄 Supabase PostgreSQL + Storage
- 🔗 QR-linked physical books
- 🌍 English, Russian, Romanian and French
- 🎨 bold brutalist UI
- 📱 responsive full-stack experience

## Architecture

```mermaid
flowchart TD
    U[User] --> AUTH[Supabase Auth]
    AUTH --> T{Tier}
    T -->|Free| F[1-book limit]
    T -->|Premium| P[Unlimited uploads]
    P --> STRIPE[Stripe subscription]
    F --> LIB[LitLab content]
    P --> LIB
    LIB --> QR[QR-connected book experience]
```

## Tech stack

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

## Local setup

```bash
git clone https://github.com/xondell/LitLabV4.5.git
cd LitLabV4.5
npm install
```

Create `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
STRIPE_PREMIUM_PRICE_ID=

# App
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Run:

```bash
npm run dev
```

## Supabase setup

Apply:

```text
supabase/migrations/001_freemium.sql
```

Create Storage buckets:

```text
covers
lab-materials
```

## Security

The following values are server secrets and must never be committed or exposed through `NEXT_PUBLIC_*`:

- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`

Review RLS before using production data or payments.

## Version relationship

V4.5 is the product-model successor to [**LitLab V3.0**](https://github.com/xondell/litlabV3.0), which remains useful as the earlier multimedia-learning baseline.

---

<div align="center">

**LitLab V4.5 — from multimedia reading prototype to subscription-aware platform.**

</div>
