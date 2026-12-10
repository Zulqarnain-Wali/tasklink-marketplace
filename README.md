# TaskLink — local services marketplace

TaskLink is a React + TypeScript marketplace for discovering local services, publishing service listings, and requesting appointments for a chosen date and task.

**Repository:** https://github.com/Zulqarnain-Wali/tasklink-marketplace

## Stack

- React 19, TypeScript, Vite
- Supabase Auth and Postgres with Row Level Security
- Framer Motion for transitions and the loading screen
- Lucide icons

## Features

- Responsive home page, service search, category filters, city filter, and price sorting
- Service cards and a preview catalogue when the database has no active listings
- Email/password sign-up and sign-in with Supabase Auth
- Provider listing creation and a personal listings view
- Booking requests with a future date/time, task notes, duration, and estimated price
- Booking dashboard for both participants, with provider accept/complete/cancel actions
- Loading animation, form feedback, validation, and responsive layout
- Adult-only booking and provider features. The interface requires an 18+ attestation, and the existing database policies independently require `profiles.age_confirmed = true`.

## Run locally

1. Install Node.js 20.19+ or 22.12+.
2. Clone this repository and install dependencies:

   ```bash
   git clone https://github.com/Zulqarnain-Wali/tasklink-marketplace.git
   cd tasklink-marketplace
   npm install
   ```

3. Copy `.env.example` to `.env.local`.
4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL printed by Vite (usually `http://localhost:5173`).

If Supabase values are absent, the site opens in preview mode using sample listings. Sample listings are intentionally not bookable.

## Deploy on GitHub Pages

The repository includes an Actions workflow that builds the Vite app for the repository subpath and deploys the generated `dist` folder automatically on pushes to `main`.

1. Open **Settings → Pages** in this repository.
2. Under **Build and deployment → Source**, select **GitHub Actions**.
3. Push to `main`, or run **Deploy TaskLink to GitHub Pages** manually from the Actions tab.
4. The site URL is [https://zulqarnain-wali.github.io/tasklink-marketplace/](https://zulqarnain-wali.github.io/tasklink-marketplace/).

The deployment build loads the public Supabase URL and publishable key from `.env.example`. Add this exact redirect URL in **Supabase Dashboard → Authentication → URL Configuration → Redirect URLs**:

```text
https://zulqarnain-wali.github.io/tasklink-marketplace/
```

The Vite base path and email-confirmation redirect both include `/tasklink-marketplace/`, which is required for this repository's GitHub Pages project site.

## Supabase connection

This project is wired to an existing Supabase project with these public tables:

- `profiles` (`id`, `full_name`, `avatar_url`, `city`, `age_confirmed`)
- `services` (`provider_id`, `title`, `category`, `description`, `price`, `price_unit`, `city`, `is_active`)
- `bookings` (`service_id`, `customer_id`, `provider_id`, `scheduled_for`, `duration_hours`, `notes`, `status`, `quoted_price`, `price_unit`)

The app uses the current schema and foreign-key names. It does not apply migrations automatically or overwrite existing data. Existing database RLS policies enforce adult-confirmed provider and booking requirements and limit booking visibility to participants. The current `age_confirmed` flag is a self-attestation, not independent age verification; before public launch, use an appropriate age-assurance process rather than treating a checkbox as proof of age.

In Supabase Dashboard, add your local URL to **Authentication → URL Configuration → Redirect URLs**:

```text
http://localhost:5173/**
```

Add the deployed site URL there too when you deploy. Email confirmation settings are controlled in **Authentication → Providers → Email**.

The browser receives only the Supabase **publishable** key. Never place a Supabase secret/service-role key or an OpenAI API key in a `VITE_` variable or frontend source. OpenAI integration is not required for the marketplace's core features.

## Checks

```bash
npm run typecheck
npm run build
```

GitHub Actions runs type-check and production build on source commits. The source restore workflow has successfully completed both checks for the committed React app. `.env.local`, `node_modules`, and build output are ignored by Git. Keep credentials local and never commit secrets.
