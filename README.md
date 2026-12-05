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
npm ci
```

Create `.env.local`:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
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

Before opening a pull request, run:

```bash
npm run lint
npm run typecheck
npm run build
```

## Supabase setup

The repository includes a local Supabase configuration and ordered migrations.
After authenticating the CLI, link the intended project and apply them:

```bash
supabase login
supabase link --project-ref <your-project-ref>
supabase db push
```

The migrations create and secure:

```text
profiles, books, characters, media, stripe_events
covers and lab-materials Storage buckets
RLS policies, explicit Data API grants, indexes and plan enforcement
```

Do not apply migrations to production until they have been tested in a Supabase
preview branch or a separate staging project.

## Vercel deployment

1. Import this GitHub repository into a new Vercel project.
2. Select Node.js 22 and leave the framework preset as Next.js.
3. Add every key from `.env.example` to Development, Preview and Production.
4. Set `NEXT_PUBLIC_SITE_URL` to the canonical URL for each environment.
5. Connect the Vercel and Supabase integrations if preview database branches are used.
6. Deploy a Preview first and validate login, upload, catalog and checkout flows.

Configure Supabase Auth URL settings with the production site URL and these
redirect patterns (plus preview equivalents when needed):

```text
https://your-domain.example/*/auth/callback
```

Create a Stripe webhook pointing to:

```text
https://your-domain.example/api/stripe/webhook
```

Subscribe it to `checkout.session.completed`,
`customer.subscription.updated`, and `customer.subscription.deleted`, then store
the signing secret as `STRIPE_WEBHOOK_SECRET` in Vercel.

## Mobile app

The Expo app lives in `mobile/` and uses Expo SDK 57. Copy
`mobile/.env.example` to `mobile/.env.local`, set the deployed web API URL, then
run `npm run mobile:typecheck` from the repository root before building it.

## Security

The following values are server secrets and must never be committed or exposed through `NEXT_PUBLIC_*`:

- `SUPABASE_SERVICE_ROLE_KEY`
- `STRIPE_SECRET_KEY`
- `STRIPE_WEBHOOK_SECRET`

Review RLS before using production data or payments.

## Version relationship

V4.5 is the product-model successor to [**LitLab V3.0**](https://github.com/xondell/litlabV3.0), which remains useful as the earlier multimedia-learning baseline.

## Mobile development commands

Install the mobile dependencies separately from the web application:

```bash
npm --prefix mobile ci
cp mobile/.env.example mobile/.env.local
```

Set the API URL in that file, then run:

```bash
npm run mobile:typecheck
npm --prefix mobile start
```

Use `npm --prefix mobile run android`, `npm --prefix mobile run ios` or `npm --prefix mobile run web` for the corresponding Expo target. A physical device needs a reachable web API URL rather than the development computer's `localhost`.

## Source guide

[Web routes](src/app) · [Shared components](src/components) · [Database migrations](supabase/migrations) · [Mobile app](mobile) · [CI workflow](.github/workflows/ci.yml) · [Environment template](.env.example)

---

<div align="center">

**LitLab V4.5 — from multimedia reading prototype to subscription-aware platform.**

</div>

## Command reference for this checkout

Node.js requirement from [package.json](package.json): `>=22.0.0`.

Install dependencies with `npm ci` from the repository root. Use [.env.example](.env.example) for the environment required by the setup instructions above. The commands below are declared in the checked-in manifest.

| Command | Runs |
| --- | --- |
| `npm run dev` | `next dev` |
| `npm run build` | `next build` |
| `npm run start` | `next start` |
| `npm run lint` | `eslint .` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run check` | `npm run lint && npm run typecheck && npm run build` |
| `npm run mobile:typecheck` | `npm --prefix mobile exec tsc -- --noEmit` |

No automated test script is declared in this package; build/lint commands do not replace interaction checks.
