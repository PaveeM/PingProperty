# PingProperty — System Design

## 1. Overview

**PingProperty** is a lightweight, serverless property listing web application built with vanilla **HTML5, CSS3, and JavaScript**, deployed as a static site on **Vercel**, and backed by **Google Sheets** via a **Google Apps Script** Web App endpoint.

The architecture is intentionally designed around **zero-cost hosting**, **minimal operational overhead**, and **non-technical content management**: property agents update listings directly inside a Google Sheet, and the web application reflects those updates dynamically without requiring a rebuild or traditional database.

---

## 2. High-Level Architecture

```mermaid
flowchart TB
    User["End User (Web Browser)"]
    Agent["Property Manager / Agent"]

    subgraph Edge["Hosting & Delivery Layer (Vercel)"]
        CDN["Vercel Global Edge CDN (Static HTML / CSS / JS)"]
        Routing["vercel.json (Rewrite Fallback Rules)"]
    end

    subgraph Backend["Headless CMS & API Layer (Google Workspace)"]
        GAS["Google Apps Script Web App (HTTP GET JSON API)"]
        Sheet[("Google Sheets (Property Listings Store)")]
    end

    subgraph Media["External Media Sources"]
        ImgCDN["Image Hosts / Unsplash"]
    end

    User -- "1. Request pages & assets (HTTPS)" --> CDN
    CDN --- Routing
    User -- "2. Fetch property JSON (fetch GET)" --> GAS
    GAS -- "3. Read rows & serialize JSON" --> Sheet
    User -- "4. Load listing & hero images" --> ImgCDN
    Agent -- "Manage listings (Create / Edit / Delete)" --> Sheet
```

### Core Components

| Layer | Technology | Responsibility |
| :--- | :--- | :--- |
| **Presentation / Frontend** | Vanilla HTML5, CSS3, ES6+ JavaScript | Renders static pages (`index.html`, `about.html`) and dynamic listing/detail views (`property.html`, `property-detail.html`). |
| **Client State & Caching** | Browser `sessionStorage` & in-memory JS array | Enables instant client-side filtering and zero-latency navigation from listing cards to the detail view. |
| **Hosting & CDN** | Vercel (`vercel.json`) | Serves static files over HTTPS via global edge nodes and handles fallback URL routing. |
| **API Layer** | Google Apps Script Web App | Exposes a public read-only `GET` endpoint returning all property listings as JSON. |
| **Data Store / CMS** | Google Sheets | Acts as the single source of truth for property records, editable directly by non-technical staff. |

---

## 3. Application Structure & Page Responsibilities

```text
PingProperty/
├── index.html            # Landing page (Hero, About preview, Contact footer)
├── about.html            # Company story, team overview, mission statement
├── property.html         # Property listing page with multi-criteria filter UI
├── properties.js         # Fetches listings, manages client-side filtering & sessionStorage handoff
├── property-detail.html  # Individual property detail container page
├── property-detail.js    # Cache-first detail renderer, bilingual parser & photo slider
├── styles.css            # Shared responsive layout (CSS Grid, Flexbox, mobile breakpoint <= 768px)
├── vercel.json           # Vercel deployment rewrite rules
└── docs/
    └── SYSTEM_DESIGN.md  # System architecture and design documentation
```

---

## 4. Data Flow & User Journeys

### 4.1 Property Listing & Client-Side Filtering Flow

When a user opens `property.html`, the app fetches the full dataset once and performs all subsequent filter operations locally in memory for immediate responsiveness.

```mermaid
sequenceDiagram
    actor User
    participant Page as property.html / properties.js
    participant API as Google Apps Script API
    participant Storage as Browser sessionStorage

    User->>Page: Navigate to property.html
    Page->>API: GET /exec (fetchProperties)
    API-->>Page: 200 OK (JSON array of properties)
    Page->>Page: Initialize filter listeners (setupFilters)
    Page->>Page: Render property cards (displayProperties)

    User->>Page: Change filter (Price / Beds / Type / Sale or Rent)
    Page->>Page: Filter in-memory array (no extra network call)
    Page->>Page: Re-render matching property cards

    User->>Page: Click "View Details" on a property card
    Page->>Storage: Save selectedProperty JSON
    Page->>User: Navigate to property-detail.html?id=<id>
```

### 4.2 Property Detail Loading (Cache-First with API Fallback)

`property-detail.js` uses a **cache-first strategy** to minimize latency when navigating from the listing page while still supporting shareable direct links and page refreshes.

```mermaid
flowchart TD
    Start["Open property-detail.html?id=X"] --> ParseID["Parse numeric propertyId from URLSearchParams"]
    ParseID --> CheckCache{"sessionStorage has 'selectedProperty'?"}

    CheckCache -- "Yes" --> VerifyID{"Parsed JSON valid AND property.id === propertyId?"}
    VerifyID -- "Yes (Cache Hit)" --> Render["renderPropertyDetail(property)"]
    VerifyID -- "No (Stale / Mismatch)" --> FetchAPI["Fetch all properties from Google Apps Script API"]
    CheckCache -- "No (Direct Link / Refresh)" --> FetchAPI

    FetchAPI --> Lookup{"Find prop where prop.id === propertyId"}
    Lookup -- "Found" --> Render
    Lookup -- "Not Found" --> NotFound["Display 'Property not found.'"]
    FetchAPI -- "Network / Parse Error" --> ErrorMsg["Display fallback error message"]

    Render --> Bilingual["splitThaiEnglish(property.HouseDetail)"]
    Render --> Gallery["Collect ImageURL* keys & init interactive photo slider"]
```

### 4.3 Key Client-Side Processing Features

1. **Multi-Criteria Filtering (`properties.js`)**
   - Supports independent combinations of **Price Range** (`0-200`, `200-400`, `400+`), **Minimum Bedrooms** (`1+` to `4+`), **Property Type** (`House`, `Condo`, `Townhouse`, `Land`), and **Listing Mode** (`Sale`, `Rent`).
   - All comparisons execute in `O(N)` over the in-memory array without re-querying the backend.

2. **Bilingual Description Splitting (`splitThaiEnglish` in `property-detail.js`)**
   - Detects the boundary where Thai text transitions to an English block using Unicode range matching (`/[\u0E00-\u0E7F]\s+[A-Z]/`), rendering Thai (`.detail-thai`) and English (`.detail-english`) descriptions in separate visually divided sections.

3. **Dynamic Multi-Photo Gallery (`property-detail.js`)**
   - Automatically discovers any column prefixed with `ImageURL` (e.g., `ImageURL`, `ImageURL2`, `ImageURL3`, ...) so agents can add an arbitrary number of images per listing in Google Sheets without code changes.
   - Drives a CSS `translateX` carousel synchronized with clickable thumbnail previews and previous/next loop controls.

---

## 5. Data Model

Each row in the backing Google Sheet is serialized by Google Apps Script into a JSON object with the following contract:

| Field | Type | Required | Description |
| :--- | :--- | :---: | :--- |
| `id` | `number` | Yes | Unique numeric identifier used in `?id=<id>` lookup. |
| `Title` | `string` | Yes | Display title of the property listing. |
| `SaleOrRent` | `"Sale" \| "Rent"` | Yes | Listing transaction type; appends `/month` for rentals. |
| `Type` | `string` | Yes | Category (`House`, `Condo`, `Townhouse`, `Land`). |
| `Location` | `string` | Yes | Neighborhood / area description. |
| `Price` | `number` | Yes | Listing price in Thai Baht (`฿`), formatted via `toLocaleString()`. |
| `Bedrooms` | `number` | No | Number of bedrooms (omitted from card summary if `0`). |
| `Bathrooms` | `number` | No | Number of bathrooms (omitted from card summary if `0`). |
| `Area` | `number \| string` | No | Property size (displayed in sq. wah / sqm). |
| `HouseDetail` | `string` | No | Full listing description (supports combined Thai + English text). |
| `ImageURL`, `ImageURL2`, ... | `string (URL)` | No | Primary card thumbnail (`ImageURL`) and gallery slider images (`ImageURL*`). |

---

## 6. Deployment & CI/CD Workflow

```mermaid
flowchart LR
    Dev["Developer"] -- "Git Push / Merge PR" --> GH["GitHub Repository (PaveeM/PingProperty)"]
    GH -- "Webhook Trigger" --> Vercel["Vercel Build & Deploy"]
    Vercel -- "PR Branch" --> Preview["Preview Deployment URL"]
    Vercel -- "main Branch" --> Prod["Production Deployment (Global Edge)"]
```

- **Continuous Deployment:** Changes pushed to GitHub trigger automatic Vercel builds—Pull Requests generate isolated preview environments, and merges to `main` promote straight to production.
- **Routing (`vercel.json`):** Configures a catch-all rewrite (`/(.*)` → `/index.html`) so unmatched paths fall back cleanly to the landing page while existing static files (`property.html`, `about.html`, `property-detail.html`, `styles.css`, JS files) are served directly.

---

## 7. Design Trade-offs & Future Evolution

### Why This Architecture?
- **Zero infrastructure cost:** Static hosting on Vercel + Google Sheets/Apps Script eliminates database and server fees.
- **Fast content turnaround:** Non-technical staff can update prices, availability, and photos directly in a familiar spreadsheet UI.
- **Zero build complexity:** No bundler, framework runtime, or package dependencies to maintain.

### Known Limitations & Planned Improvements

| Area | Current Limitation | Planned Evolution |
| :--- | :--- | :--- |
| **API Caching & Quota** | Browser calls Google Apps Script directly on every uncached page load, exposing the script URL and relying on Apps Script rate limits. | Introduce a **Vercel Serverless Function** (`/api/properties`) with `Cache-Control: s-maxage` edge caching and store the Apps Script URL in environment variables. |
| **Security Hardening** | Dynamic fields are inserted via `innerHTML` without HTML escaping or URL validation, and `vercel.json` does not yet define security headers. | Migrate rendering to safe DOM APIs (`createElement` / `textContent`), validate `https:` image URLs, and add `Content-Security-Policy`, `X-Frame-Options`, and `X-Content-Type-Options` headers in `vercel.json`. |
| **Scalability** | Fetching the entire Sheet into browser memory works well for dozens to a few hundred listings, but degrades at thousands of records. | Move to a dedicated database (e.g., Supabase / PostgreSQL / Firestore) with server-side pagination and indexed filtering. |
| **SEO & Social Sharing** | Property detail pages are client-rendered, so crawlers and link previews do not see per-property metadata. | Adopt Static Site Generation (SSG) or Incremental Static Regeneration (ISR) via Next.js or Astro for per-listing meta tags and Open Graph previews. |
| **Media Delivery** | Relies on third-party image hotlinks and external placeholder URLs. | Self-host static/fallback assets and store listing photos in a dedicated object storage + image optimization CDN (WebP/AVIF). |
