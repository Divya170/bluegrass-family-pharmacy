# Bluegrass Family Pharmacy

A community pharmacy website with a patient-facing refill workflow and a staff
back office. The static HTML design supplied for this project has been rebuilt
as a dynamic application: every piece of content, every contact detail, and
every refill request now lives in the database and is editable without touching
code.

- **Frontend** — Next.js 14 (App Router, TypeScript)
- **Backend** — NestJS 10 (TypeScript, TypeORM, class-validator)
- **Database** — SQLite via `better-sqlite3`

---

## Quick start

```bash
npm run install:all     # install backend + frontend dependencies
npm run build           # compile both
npm start               # API on :4000, site on :3000
```

For development with hot reload:

```bash
npm run dev
```

Then open <http://localhost:3000>. The database file and its seed content are
created automatically on first boot.

### Admin access

<http://localhost:3000/admin> — credentials come from `backend/.env`:

```
ADMIN_EMAIL=admin@bluegrasspharmacy.test
ADMIN_PASSWORD=bluegrass-admin
```

Change both before deploying anywhere public, along with `JWT_SECRET`.

---

## Project structure

```
bluegrass-family-pharmacy/
├── backend/                  # NestJS API
│   ├── src/
│   │   ├── entities/         # TypeORM models (one file per table)
│   │   ├── modules/          # One folder per domain: controller + service + DTOs
│   │   ├── common/           # Pagination, exception filter, logging interceptor
│   │   ├── database/         # Connection, seeding, seed content
│   │   └── main.ts           # Bootstrap, CORS, global validation
│   └── .env
├── frontend/                 # Next.js app
│   ├── app/                  # Routes: /, /services, /refill, /about,
│   │   │                     #         /resources, /faq, /contact, /admin/*
│   │   └── globals.css       # Base styles, hover states, breakpoints
│   ├── components/           # Header, Footer, RefillForm, admin managers…
│   └── lib/                  # theme.ts (design tokens), api.ts, types.ts
├── database/
│   └── app.sqlite            # Created on first run
└── package.json              # Orchestration scripts
```

---

## How the static design was converted

The source file was a single hash-routed page with all content hardcoded in
JavaScript constants. Everything below moved into the database and is now
editable through `/admin`:

| Was hardcoded | Now |
| --- | --- |
| 6 services with detail bullets | `services` + `service_details` tables |
| 12 FAQs | `faqs` table; filter chips derived from live categories |
| 8 external resource links | `resources` table; home-page picks use `isFeatured` |
| 4 draft article slots | `articles` table with a review workflow |
| 4 team slots | `team_members` table |
| Opening hours | `opening_hours` table |
| Contact method radio options | `contact_methods` table |
| Phone, email, address, portal URL (component props) | `site_settings` singleton |
| Form submission simulated with `setTimeout` | Real `POST /api/refill-requests` |

### Behaviour preserved from the original

Mobile menu, dismissible review banner, service accordions, FAQ accordions,
category filters on FAQ and resources, sticky mobile action bar, scroll-reveal
animation, and the refill form's full lifecycle — per-field validation on blur,
an error summary that focuses the first invalid field, loading state, success
screen, and reset.

### Two deliberate changes

1. **Responsive breakpoints.** The original switched between desktop and mobile
   chrome with a JavaScript width check, which cannot run before hydration.
   That is now a CSS media query, so the correct header renders on first paint
   at every screen size.
2. **Real routes.** `#/services` became `/services`, giving each page its own
   URL, metadata, and server-rendered HTML.

---

## Business logic

The static form only simulated a submission. The real workflow adds:

**Validation.** Every rule runs on the server as well as in the browser, using
the same patient-facing wording from the design. The browser copy is for speed;
the API is what actually protects the data. Cross-field rules are enforced too —
choosing "Email" as the contact method requires an email address.

**Reference numbers.** Each request gets a short code such as `BFP-X2JB8N`,
drawn from an alphabet with no easily-confused characters so patients can read
it back over the phone.

**Duplicate detection.** The same phone number and medication submitted within
an hour is linked to the original request rather than silently duplicated.

**PHI flagging.** Submissions mentioning diagnoses, test results, and similar
terms are flagged for staff. They are never blocked — the request still needs
handling — but the detail view tells staff to continue by phone.

**Status workflow.** Requests move through a state machine; illegal jumps are
rejected with a readable message.

```
received → in_review → awaiting_prescriber → ready → completed
     └──────────┴───────────────┴──────────────┴──→ cancelled
```

**Article review gate.** Health content cannot go live unreviewed. Publishing
requires both a body and a named licensed pharmacist; un-publishing clears the
previous sign-off.

**Graceful degradation.** Unset contact details render as "To confirm" chips
rather than broken links, exactly as the design intends. Fill in a phone number
and the placeholders across the site become live `tel:` links; add a portal URL
and the dashed panel on the refill page becomes an active button.

---

## API reference

Base URL `http://localhost:4000/api`. Read endpoints are public; writes require
`Authorization: Bearer <token>`.

### Public

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | Service check |
| `GET` | `/site/bootstrap` | Settings, hours, and nav in one call |
| `GET` | `/settings` | Contact details with display fallbacks resolved |
| `GET` | `/hours` | Active opening hours |
| `GET` | `/services` | `?search=` `?core=true` |
| `GET` | `/services/slug/:slug` | Single service |
| `GET` | `/faqs` | `?category=` `?search=` |
| `GET` | `/faqs/categories` | Filter chips |
| `GET` | `/resources` | `?category=` `?search=` `?featured=true` |
| `GET` | `/resources/categories` | Filter chips |
| `GET` | `/articles` · `/articles/published` | Pharmacist guides |
| `GET` | `/team` · `/contact-methods` | Published rows |
| `POST` | `/refill-requests` | Submit a request |
| `GET` | `/refill-requests/statuses` | Status vocabulary |
| `GET` | `/refill-requests/reference/:ref` | Patient status lookup |

### Admin

| Method | Path | Purpose |
| --- | --- | --- |
| `POST` | `/auth/login` | Exchange credentials for a 12-hour token |
| `GET` | `/auth/me` | Validate a stored token |
| `GET` | `/stats` | Dashboard counts |
| `GET` | `/refill-requests` | `?status=` `?search=` `?flagged=` `?page=` `?limit=` |
| `GET` | `/refill-requests/:id` | Detail plus allowed next statuses |
| `PATCH` | `/refill-requests/:id/status` | Move through the workflow |
| `DELETE` | `/refill-requests/:id` | Remove a request |
| `PATCH` | `/settings` | Update pharmacy details |
| `GET/POST/PATCH/DELETE` | `/services`, `/faqs`, `/resources`, `/articles`, `/team`, `/hours`, `/contact-methods` | Full CRUD |
| `POST` | `/services/reorder` | Reorder by id list |
| `PATCH` | `/articles/:id/status` | Draft / in review / published |

### Error format

Failures share one shape, so forms can highlight individual inputs:

```json
{
  "statusCode": 400,
  "message": "Please check the highlighted fields before submitting.",
  "fieldErrors": {
    "phone": "That number looks short. Include the area code, e.g. 502 555 0142."
  },
  "path": "/api/refill-requests",
  "timestamp": "2026-08-16T18:00:00.000Z"
}
```

---

## Configuration

`backend/.env`

| Variable | Default | Notes |
| --- | --- | --- |
| `PORT` | `4000` | API port |
| `DATABASE_PATH` | `../database/app.sqlite` | Relative to `backend/` |
| `CORS_ORIGIN` | `http://localhost:3000` | Comma-separated for several origins |
| `JWT_SECRET` | `change-this-in-production` | **Change before deploying** |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | see `.env.example` | **Change before deploying** |

`frontend/.env.local`

| Variable | Default | Notes |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api` | Used by the browser |
| `API_URL` | same | Used by server components |

---

## Accessibility and responsiveness

Skip link, visible focus rings, `aria-expanded` and `aria-controls` on every
disclosure, `role="alert"` on validation messages, `aria-current` on the active
nav item, and 44px-plus touch targets throughout. `prefers-reduced-motion` is
respected — scroll reveals resolve immediately rather than animating. Layouts
use intrinsic CSS grid sizing, so they reflow from desktop to tablet to phone
without fixed breakpoints; admin tables scroll horizontally instead of breaking.

## Content and safety notes

Items awaiting pharmacy sign-off are marked with amber "To confirm" chips rather
than filled with invented detail — opening hours, delivery area, accepted
insurance plans, turnaround time, team names, and the founder's story. The
refill form states plainly that it is not a secure medical messaging channel,
and the resources page carries a standing note that general education does not
replace advice from a pharmacist or doctor.
