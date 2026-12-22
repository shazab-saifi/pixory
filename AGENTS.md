# Pixory Agent Guide

## Project overview

Pixory is a Pexels-inspired photo and video discovery application. Users can browse curated Pexels media, search photos or videos, preview and download media, authenticate, and save media into collections.

The project is a Next.js App Router application. It uses server-rendered route segments where possible and client components for interactive UI, local UI state, React Query, and browser APIs.

## Stack

- **Framework:** Next.js 15, React 18, TypeScript (strict mode)
- **Styling:** Tailwind CSS 4, `tailwind-merge`, `class-variance-authority`
- **Server state:** TanStack React Query v5
- **Client UI state:** Zustand (shared dialog state only)
- **Authentication:** NextAuth v4 with Google and credentials providers
- **Database:** PostgreSQL via Prisma
- **External media API:** Pexels API (API calls are made through `app/api/*` routes)
- **Forms/validation:** React Hook Form, Zod, `@hookform/resolvers`
- **Notifications:** Sonner
- **Animation/layout helpers:** Motion, `react-masonry-css`, `react-loading-skeleton`

## Repository map

```text
app/                         App Router routes, layouts, and route handlers
  (auth)/                    Sign-in and sign-up pages
  api/                       Server-side API endpoints
  collection/[slug]/         Collection detail route
  search/                    Search page and client search coordinator
components/                  Reusable UI and feature components
  ui/                        Reusable UI primitives (for example, inputs and radio groups)
  auth/                      Authentication UI
  collection/                Collection UI
  profile/                   Profile/collection-management UI
  Navbar/, Footer/, ...      Feature-scoped component groups
hooks/                       Reusable client-side React hooks
lib/                         Shared types, utilities, clients, stores, and data helpers
prisma/                      Prisma schema and committed migrations
public/                      Static images and SVG assets
screenshots/                 README/demo images
middleware.ts                Authentication middleware (currently protects /profile)
```

Use the `@/` alias for imports rooted at the repository root, e.g. `@/components/Button` or `@/lib/types`.

Place reusable, domain-agnostic UI primitives in `components/ui/`. Keep feature-specific components in their relevant feature directory or directly under `components/` when they are shared only within Pixory's product UI.

## Architecture and data flow

### Rendering and providers

- `app/layout.tsx` is the application shell. It obtains the server session and wraps pages with React Query, NextAuth's `SessionProvider`, Sonner's `Toaster`, and the progress bar.
- Add `"use client"` only when a component uses React hooks, event handlers, browser-only APIs, Zustand, React Query hooks, or client auth hooks. Keep pages/layouts as server components when they do not need client behavior.
- Do not import server-only concerns (Prisma, secrets, Node APIs) into a client component.

### Media browsing and search

- `PhotosSection` and `VideosSection` own the infinite media queries and masonry result grids. The active media type is URL state (`type=photos|videos`), so a search can be refreshed or shared.
- `lib/fetchdata.ts` calls local API routes and normalizes Pexels's `next_page` URL into `nextPage` for React Query.
- `getNextPageParam` returns `lastPage.nextPage`. A `null`/missing `nextPage` means pagination is complete, not an error; React Query will set `hasNextPage` to `false`.
- Empty results, loading, malformed-data, and request-error states must be distinct. A successful response with an empty first page is an empty state, not a failed request.
- Pexels API keys must remain server-side. Browser code must call local `/api/*` endpoints rather than Pexels directly.

### Auth and persistence

- `lib/auth.ts` configures NextAuth. `middleware.ts` currently guards `/profile`.
- `lib/prismaClient.ts` is the shared Prisma client; use it rather than constructing new clients in route handlers.
- `prisma/schema.prisma` defines users, collections, photos, videos, video files, and the polymorphic `CollectionMedia` join table.
- Any schema change requires a reviewed Prisma migration committed under `prisma/migrations/`. Do not edit existing migration SQL after it has been applied.

### API routes

- Route handlers live in `app/api/<feature>/route.ts` and should validate input, authenticate/authorize when user data is involved, and return an appropriate HTTP status plus a stable JSON shape.
- Return non-2xx statuses for failures. Client fetch helpers must check `response.ok` before treating a response as usable data.
- Do not return raw provider errors, stack traces, credentials, or database internals to the browser. Log enough server context for diagnosis and return a safe message.

## State-management rules

Choose state by its owner and lifetime:

| State kind                  | Preferred home                              | Examples                                              |
| --------------------------- | ------------------------------------------- | ----------------------------------------------------- |
| Server/API state            | TanStack React Query                        | search results, collections fetched from APIs         |
| URL/shareable state         | route params or search params               | search query, media type, collection slug             |
| Local, short-lived UI state | `useState` / `useReducer`                   | open dialog, selected media, input draft, hover state |
| Cross-tree client UI state  | Zustand                                     | shared thanks-dialog state                            |
| Auth session                | NextAuth `SessionProvider` / server session | current signed-in user                                |

- Do not duplicate React Query data in Zustand or component state merely to make it accessible elsewhere. Invalidate or update the relevant query after mutations.
- Keep Zustand stores small and domain-focused. Export a typed hook and explicit actions; avoid one catch-all global store.
- Select only the slice of Zustand state a component needs to reduce unnecessary rerenders.
- Reset state that is scoped to changing inputs. For example, media deduplication state must reset when the search query or media type changes.
- Derive values from existing state/props instead of storing them separately whenever possible.
- Model async UI explicitly: loading, success-with-data, success-empty, error, and pagination-in-progress are different states.
- Use stable React Query query keys that include every fetch input (for example media type, query, filters). Keep query functions side-effect free.

## Component design and props

- Prefer focused components with one clear responsibility. Extract an independently reusable or complex region rather than creating very large page components.
- Keep data fetching close to the feature boundary that owns its loading/error/empty states. Presentational children should receive already-shaped data and callbacks.
- Define a named `type` or `interface` for non-trivial props. Use domain types from `lib/types.ts` rather than re-declaring equivalent shapes.
- Make required data and behavior required props. Use optional props only when the absence has a clear, intentional behavior.
- Prefer semantic prop names: `isOpen`, `onClose`, `onSelect`, `media`, `variant`, `className`. Event callbacks should begin with `on`; internal handlers should begin with `handle`.
- Pass the smallest useful surface area. Prefer a specific callback such as `onSelect(photo)` over passing a parent setter or an entire store.
- Do not use `any`, broad index signatures, or loosely typed objects to bypass a design decision. Narrow external API data at the boundary before it reaches UI components.
- Avoid boolean-prop explosions. When several flags control one visual behavior, use a discriminated `variant`/`status` prop or compose smaller components.
- Keep controlled/uncontrolled behavior unambiguous. Inputs that receive `value` also need an `onChange`; do not switch modes during a component's lifetime.
- Use stable, domain-backed list keys (Pexels/database IDs), never array indexes for mutable lists.
- Support composition with `children` only when it makes the API clearer. Accept `className` for reusable visual primitives and merge it safely with Tailwind-aware utilities where applicable.
- Favor accessible native elements. Icon-only controls need an accessible name; dialogs need usable focus and escape/close behavior; images need meaningful `alt` text or an intentional empty alt.

## Styling and UI conventions

- Use Tailwind utility classes and follow the existing responsive patterns. Keep complex, repeated visual primitives in components rather than duplicating class strings across routes.
- Reuse existing primitives (`Button`, `Dialog`, `Spinner`, `SkeletonLoading`, preview cards) before introducing near-duplicates.
- Preserve responsive masonry behavior in media sections and test narrow and wide viewports after layout changes.
- New external image hosts require an explicit `images.remotePatterns` entry in `next.config.ts`.

## TypeScript, quality, and safety rules

- Keep TypeScript strict. Add or refine types rather than silencing compiler errors.
- Validate untrusted input at route and form boundaries with Zod or explicit checks. Treat external Pexels responses as untrusted before relying on nested fields.
- Never commit `.env*` secrets, database URLs, provider client secrets, API keys, access tokens, or production user data.
- Expected environment variables include `DATABASE_URL`, `PEXELS_API_KEY`, `NEXTAUTH_SECRET`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`.
- Preserve existing user changes. Do not use destructive Git commands (`reset --hard`, forced checkout) or rewrite migrations unless explicitly asked.
- Keep changes scoped to the request. Do not refactor unrelated files solely for style.

## Commands

```bash
# Start local development
npm run dev

# Type-check without emitting files
npx tsc --noEmit

# Check formatting
npm run format:check

# Format the repository
npm run format

# Build (also generates Prisma client)
npm run build

# Create a development Prisma migration
npm run db:migrate

# Run the production server after migrations
npm run start:prod
```

There is no dedicated automated test script at present. For a change, at minimum run the narrowest relevant checks (typically Prettier and `npx tsc --noEmit`), then manually exercise the changed UI/API path. Use `npm run build` for broader integration confidence when practical.

## Working checklist

1. Inspect the relevant route, component, hooks, and data/API boundary before editing.
2. Identify rendering ownership and select the right state location.
3. Implement loading, empty, error, and success behavior where asynchronous data is shown.
4. Keep credentials and provider calls on the server; validate route inputs.
5. Run formatting and type checks appropriate to the change.
6. Review the diff for accidental changes, regressions in responsive/accessibility behavior, and secret exposure.
