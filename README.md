# YANA — You Are Not Alone

## Project Overview
- **Name**: YANA (You Are Not Alone)
- **Goal**: A warm, bright, inviting church-ministry website that merges two earlier design concepts ("hearth" + "sunlit") into one cohesive site people want to return to.
- **Features**:
  - Home, About, Ministries, and Prayer Garden pages sharing one nav + one footer
  - Dedicated Contact Us page (`/contact`) with the shared "Let's connect" form and a reason-pill selector (question / volunteer / give / prayer / updates) that changes its own label, placeholder and fine print via JS; every "Donate", "Volunteer", "Order", "Sign up" etc. link across the site deep-links to `/contact?reason=...` to preselect the right pill. The form also includes an optional mailing address field.
  - Prayer requests submitted through either the Prayer Garden page or the shared contact form (when reason = prayer and "share on wall" is checked) are stored in Cloudflare D1 and shown publicly
  - Scrolling "Names of God" marquee, "Sundays at YANA" schedule, text-over-image sections (Unapologetically-Faithful-style), and a Shannon-Dvorak-style personal About page with fun facts and family photos
  - Services page (Daily Email Message, Monthly Messages Booklet, Annual Ladies Retreat, Event Speaker) with a 4-up card grid linking down to matching detail sections on the same page
  - Resources page (A Right Relationship $15, Praying with God $5, Praise Be to God $5, plus an Other Suggestions list of general study tools) with the same 4-up card grid + detail-section pattern as Services, plus a multi-item **Order a book** form just above the "Have a question about these resources?" CTA — customers can check off any combination of the three books, pick a quantity for each, and see a live, server-verified total before submitting
  - Dedicated Annual Ladies Retreat page (`/ladies-retreat`) with a photo gallery, guest testimonials, and its own sign-up form (stored in Cloudflare D1); the Services page's retreat "More Information" button links directly to it
  - "Sign Up For Newsletter" panel inside the shared footer contact form on every page — checkboxes for the weekly email newsletter and the monthly booklet, with a mailing address field that only appears (and becomes required) once the booklet checkbox is checked; signups are stored in Cloudflare D1
  - Password-protected admin page (`/admin`, HTTP Basic Auth) with four moderation panels:
    - **Prayer Garden moderation** — review pending prayer requests, approve/unpublish, or publish a note directly
    - **Contact form messages** — browse every Contact Us submission split into Unread / Read lists, mark messages read or unread, and delete ones you're done with
    - **Book orders** — browse every Resources-page book order split into Open / Fulfilled lists, showing each order's items, quantities, total, buyer info, and mailing address; mark orders fulfilled/open, or delete ones you're done with
    - **Newsletter & booklet signups** — browse everyone who signed up for the weekly email newsletter and/or the monthly messages booklet (a signup can appear in both lists), showing name, email, and mailing address when provided; delete signups as needed
  - Licensed, vetted photography throughout (sourced via `image_search`, screened with `understand_images` to exclude AI/cartoon-looking results)

## URLs
- **Production**: https://f73417bb-e976-46ad-b152-108a8f352be3.vip.gensparksite.com
- **Admin**: https://f73417bb-e976-46ad-b152-108a8f352be3.vip.gensparksite.com/admin (HTTP Basic Auth — credentials set as Cloudflare secrets `ADMIN_USERNAME` / `ADMIN_PASSWORD`)
- **GitHub**: https://github.com/jaimyon/YANA (branch `main`)
- **Local/dev preview**: served via PM2 + `wrangler pages dev` on port 3000 inside the sandbox (use `GetServiceUrl` for a temporary public link)

## Routes / API
| Method | Path | Description |
|---|---|---|
| GET | `/` | Home page (hero, names marquee, 3-step onboarding, prayer-wall preview, ministries preview, message/prayer panes) |
| GET | `/about` | About page (portrait, pull quote, family photos, fun facts) |
| GET | `/ministries` | Ministries page (4-card grid, women's/men's ministry splits, serve CTA) |
| GET | `/prayer-garden` | Prayer Garden page (submission form + full public wall) |
| GET | `/services` | Services page (Daily Email Message, Monthly Messages Booklet, Annual Ladies Retreat, Event Speaker) |
| GET | `/resources` | Resources page (A Right Relationship, Praying with God, Praise Be to God, Other Suggestions, multi-item Order a book form) |
| GET | `/ladies-retreat` | Dedicated Annual Ladies Retreat page (intro, picture gallery, testimonials, sign-up form) |
| GET | `/contact` | Dedicated Contact Us page (shared "Let's connect" form incl. optional address + newsletter signup panel). Accepts `?reason=question\|volunteer\|give\|prayer\|updates` to preselect a reason pill |
| GET | `/admin` | Password-protected (Basic Auth) admin page: Prayer Garden moderation + Contact form messages + Book orders + Newsletter & booklet signups |
| POST | `/api/prayer-requests` | Body: `{ name?, message, is_public? }` → inserts into `prayer_requests` |
| POST | `/api/contact` | Body: `{ name?, email?, address?, reason, message?, share_on_wall? }` → inserts into `contact_messages`; if `reason === 'prayer'` and `share_on_wall` is true, also inserts into `prayer_requests` |
| POST | `/api/newsletter` | Body: `{ name, email, wants_newsletter?, wants_booklet?, mailing_address? }` → inserts into `newsletter_signups`. Requires `name` and `email`; requires `mailing_address` when `wants_booklet` is true (enforced both client- and server-side) |
| POST | `/api/retreat-signup` | Body: `{ name, email, phone?, guests?, message? }` → inserts into `retreat_signups`. Requires `name` and `email` |
| POST | `/api/book-orders` | Body: `{ items: [{ book, quantity }], total_amount, name, email, address, message? }` → validates each `book` against the server-side `BOOK_CATALOG` price map, recomputes the total server-side (ignoring the client-sent total), and inserts into `book_orders` |
| GET | `/api/admin/*` | Basic Auth protected. Includes prayer-request moderation endpoints and: |
| GET | `/api/admin/contacts` | Returns all `contact_messages` (incl. `is_read`), newest first |
| POST | `/api/admin/contacts/:id/read` | Marks a contact message read |
| POST | `/api/admin/contacts/:id/unread` | Marks a contact message unread |
| DELETE | `/api/admin/contacts/:id` | Deletes a contact message |
| GET | `/api/admin/book-orders` | Returns all book orders (`items`, `total_amount`, `name`, `email`, `address`, `message`, `is_fulfilled`, `created_at`) |
| POST | `/api/admin/book-orders/:id/fulfill` | Marks a book order fulfilled |
| POST | `/api/admin/book-orders/:id/unfulfill` | Marks a book order open (not yet fulfilled) |
| DELETE | `/api/admin/book-orders/:id` | Deletes a book order |
| GET | `/api/admin/newsletter-signups` | Returns all newsletter/booklet signups (`name`, `email`, `wants_newsletter`, `wants_booklet`, `mailing_address`, `created_at`) |
| DELETE | `/api/admin/newsletter-signups/:id` | Deletes a newsletter/booklet signup |

## Data Architecture
- **Storage**: Cloudflare D1 (SQLite), binding name `DB` — local database `webapp-production`, production database `f73417bb-e976-46ad-b152-108a8f352be3-db`
- **Tables**:
  - `prayer_requests(id, name, message, is_public, status, created_at)`
  - `contact_messages(id, name, email, address, reason, message, is_read, created_at)`
  - `newsletter_signups(id, name, email, wants_newsletter, wants_booklet, mailing_address, created_at)`
  - `retreat_signups(id, name, email, phone, guests, message, created_at)`
  - `book_orders(id, items [JSON array of {book, quantity, price}], total_amount, name, email, address, message, is_fulfilled, created_at)`
- **Migrations**: `migrations/0001_initial.sql` … `0009_add_book_order_fulfilled.sql`, applied locally via `wrangler d1 migrations apply webapp-production --local` and automatically applied to production on each `gsk hosted deploy`
- **Seed data**: `seed.sql` (8 sample prayer requests for local demo)

## User Guide
- Browse Home / About / Prayer Garden / Services / Resources / Contact Us from the top nav (mobile: hamburger menu).
- Click "Contact Us" in the header or footer (or any "Donate", "Volunteer", "Order this book", "Sign up" etc. link throughout the site) to reach the dedicated `/contact` page and its shared contact form.
- Pick a reason pill (question, volunteer, give, prayer, updates) — the form adapts its label and fine print. An optional address field is available if you'd like to provide one.
- If the reason is "prayer request," you can optionally check a box to also share it (anonymously if you like) on the public Prayer Garden.
- Below the contact form, click "Sign Up For Newsletter" to open the newsletter panel: check the weekly email newsletter and/or the monthly booklet, enter your name and email, and — if you checked the booklet — your mailing address (the field appears and becomes required automatically).
- The Prayer Garden page itself has its own quick-add form plus the full list of shared requests.
- The Services page's four cards jump down to their own detail sections on the same page (Daily Email Message, Monthly Messages Booklet, Annual Ladies Retreat, Event Speaker).
- The Resources page's four cards do the same for A Right Relationship ($15), Praying with God ($5), Praise Be to God ($5), and Other Suggestions — a list of general study tools (concordance, study Bible, Bible dictionary, devotional journal). Each "Order this book" button jumps down to the **Order a book** form, where you can check off any combination of books, set a quantity for each, and see the total update live before submitting your name, email, mailing address, and an optional note.
- On the Services page, the Annual Ladies Retreat section's "More Information" button goes straight to `/ladies-retreat` — a dedicated page with a photo gallery, guest testimonials, and its own sign-up form for September 10–12, 2027 at Camp Allen.
- Ministry staff sign in at `/admin` (HTTP Basic Auth) to moderate Prayer Garden submissions and to read/manage Contact Us messages (mark read/unread, delete).

## Deployment
- **Platform**: Cloudflare Pages via Genspark-hosted deploy (Workers for Platform)
- **Status**: ✅ Active — https://f73417bb-e976-46ad-b152-108a8f352be3.vip.gensparksite.com
- **Tech Stack**: Hono + TypeScript (JSX) + Cloudflare D1 + vanilla CSS/JS, Vite build, Wrangler
- **Secrets set in production**: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `ADMIN_EMAIL`
- **Known gap**: `RESEND_API_KEY` is not set in production (the key on file returns 401/invalid) — contact-form/prayer-request email notifications don't send, but all submissions are still stored correctly in D1 regardless.
- **Last Updated**: 2026-12-26 (Added Newsletter & booklet signups admin section: view/delete management for newsletter and monthly booklet signups)

## Known Follow-ups
- `RESEND_API_KEY` needs a valid key before email notifications (contact form / prayer requests) will actually send.
- `[Placeholder]` text remains on the Services page (Daily Email Message, Monthly Messages Booklet sections) and in some board member bios on the About page.
- Mobile hamburger nav was added (`.navtoggle` button) — verify on-device periodically.
- The About-page portrait currently reuses a generic "woman with coffee" stock photo as a placeholder; swap for a real staff/leader photo when available.
