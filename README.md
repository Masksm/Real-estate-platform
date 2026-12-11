# Real Estate Platform

A premium, international real-estate marketplace and management platform built with Next.js App Router, TypeScript, Supabase and Vercel.

> **Brand note:** “Aurelia Estates” is a temporary working identity. Replace it through shared site configuration as brand decisions are finalized.

## Current foundation

- Next.js App Router with TypeScript.
- Responsive public property-discovery landing page.
- Live published-listing query against Supabase (no fabricated inventory or statistics).
- Search filters for location, transaction type and property type.
- Supabase PostgreSQL schema for profiles, properties, media, favorites, inquiries, countries, currencies and audit logs.
- Initial row-level security policies and public property-media storage bucket.
- Vercel project created and Supabase public environment configuration added.

## Stack

- Next.js 15 / React 19
- TypeScript
- Supabase Auth, PostgreSQL, Storage and Row Level Security
- Tailwind CSS v4
- Lucide icons
- Vercel

## Local setup

1. Install Node.js 20.9 or newer.
2. Copy `.env.example` to `.env.local`.
3. Set the Supabase project URL and publishable key in `.env.local`.
4. Run `npm install`.
5. Start the app with `npm run dev`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable key (public client key; protected by RLS) |
| `NEXT_PUBLIC_SITE_URL` | Canonical public site URL |

Never commit service-role keys, database passwords, access tokens or other secrets.

## Implementation status

The repository currently contains the initial public experience and backend foundation. Customer authentication and dashboard, property-detail routes, listing management, staff administration, super-admin controls, advanced currency conversion, audit workflows, tests and production deployment remain subsequent implementation phases. Do not treat these features as complete until implemented and tested.

## Database

The initial schema and access policies are currently applied to the connected Supabase project. Future changes should be recorded as versioned SQL migrations in `supabase/migrations/` and applied deliberately.

## License

Proprietary project.