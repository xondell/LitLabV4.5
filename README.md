# LitLab V4.5 — Freemium Literature Hub

LitLab is a full-stack, multi-lingual literature laboratory web application built with **Next.js 16**, **TypeScript**, **Supabase**, and **Stripe**. It connects physical library books (via QR codes) to student-created multimedia content such as podcasts, games, infographics, and videos.

## 🚀 V4.5 Features (Freemium Rewrite)

- **Subscription Model**: Integrated Stripe for handling Premium (`creator`) and Free (`student`) subscription tiers.
- **Freemium Gates**: 
  - Free users are limited to 1 uploaded book.
  - Premium users get access to unlimited uploads and unblurred, high-res QR codes for physical books.
- **Bold Brutalist UI**: High-contrast Lime Green (#C1FF00) and Black (#000000) design.
- **Multi-lingual Support**: Full internationalization (i18n) via `next-intl` for English, Russian, Romanian, and French.
- **Robust Auth & Storage**: Supabase handles all authentication, Row Level Security, and multimedia file storage.

## 🛠 Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Styling**: Tailwind CSS v4
- **Database/Auth/Storage**: Supabase (PostgreSQL)
- **Payments**: Stripe
- **Internationalization**: next-intl

## 📦 Getting Started

1. Clone the repository.
2. Install dependencies: `npm install`
3. Set up your `.env.local`:
   ```env
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

   # Stripe Configuration
   STRIPE_SECRET_KEY=your-stripe-secret-key
   STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret
   STRIPE_PREMIUM_PRICE_ID=your-stripe-price-id

   # Site URL
   NEXT_PUBLIC_SITE_URL=http://localhost:3000
   ```
4. Run the development server: `npm run dev`

## 🧪 Database & Supabase Setup

1. **SQL Migration**: Run the SQL script located in `supabase/migrations/001_freemium.sql` in your Supabase SQL Editor. This sets up the schema, functions, triggers, and Row Level Security.
2. **Storage Buckets**: In your Supabase Storage dashboard, create two buckets: `covers` and `lab-materials`. Set both to **Public**.

---
Created with ❤️ for students and literature lovers.
