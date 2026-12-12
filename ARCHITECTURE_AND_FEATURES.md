# GrocerFlow — Complete System Architecture, Features, Functions, Animations & Tech Stack Guide

This document explains every subject in the **GrocerFlow** platform: how each module works end-to-end, all core client/server functions and API endpoints, every UI animation and interaction pattern, and the full technology stack.

---

## Table of Contents

1. [High-Level System Overview](#1-high-level-system-overview)
2. [Technology Stack](#2-technology-stack)
3. [Subject-by-Subject Architecture & Workflows](#3-subject-by-subject-architecture--workflows)
   - [3.1 Routing & Role-Based Access Control (RBAC)](#31-routing--role-based-access-control-rbac)
   - [3.2 Multi-Tenant Storefront PWA (`/`, `/store`)](#32-multi-tenant-storefront-pwa--store)
   - [3.3 Top Spotlight Strip (New Arrivals & Fast-Moving Quick-Add)](#33-top-spotlight-strip-new-arrivals--fast-moving-quick-add)
   - [3.4 Offer Prices System (15-Offer Catalog Rule)](#34-offer-prices-system-15-offer-catalog-rule)
   - [3.5 Promotional Carousel & 26 Department Shelves](#35-promotional-carousel--26-department-shelves)
   - [3.6 Shopping Cart, Promo Codes, QNAS Addresses & WhatsApp Checkout](#36-shopping-cart-promo-codes-qnas-addresses--whatsapp-checkout)
   - [3.7 Shopper Authentication, Saved Profiles & Order Tracking](#37-shopper-authentication-saved-profiles--order-tracking)
   - [3.8 Merchant Dashboard & Catalog CMS (`/merchant`)](#38-merchant-dashboard--catalog-cms-merchant)
   - [3.9 Real-Time Order Manager (`/orders`)](#39-real-time-order-manager-orders)
   - [3.10 Super Admin Portal (`/admin`, `/admin/users`, `/admin/analytics`, `/admin/settings`)](#310-super-admin-portal-admin-adminusers-adminanalytics-adminsettings)
   - [3.11 Firebase Firestore Cloud Sync & Security Rules](#311-firebase-firestore-cloud-sync--security-rules)
   - [3.12 Backend Server Sync (`/api/store-sync/*`) & LocalStorage Hydration](#312-backend-server-sync-apistore-sync--localstorage-hydration)
   - [3.13 Google Sheets Two-Way Catalog & Order Sync](#313-google-sheets-two-way-catalog--order-sync)
   - [3.14 Custom Domain DNS Verification & Dynamic PWA Manifests](#314-custom-domain-dns-verification--dynamic-pwa-manifests)
   - [3.15 AI Content & Studio Integrations (`@google/genai`)](#315-ai-content--studio-integrations-googlegenai)
   - [3.16 Progressive Web App (PWA), Offline Support & Auto-Update](#316-progressive-web-app-pwa-offline-support--auto-update)
4. [Complete Function & API Reference](#4-complete-function--api-reference)
   - [4.1 Global State Actions (`src/context/AppStateContext.tsx`)](#41-global-state-actions-srccontextappstatecontexttsx)
   - [4.2 Catalog CRUD & Hydration Utilities (`src/utils/catalogCrud.ts`)](#42-catalog-crud--hydration-utilities-srcutilscatalogcrudts)
   - [4.3 Firestore Sync & Payloads (`src/utils/firestoreSync.ts`, `firestorePayloads.ts`)](#43-firestore-sync--payloads-srcutilsfirestoresyncts-firestorepayloadsts)
   - [4.4 WhatsApp, Store Sync, PWA, Domain & Workbook Utilities](#44-whatsapp-store-sync-pwa-domain--workbook-utilities)
   - [4.5 Express Backend API Routes (`server.ts`)](#45-express-backend-api-routes-serverts)
5. [Animations, Visual Effects & Micro-Interactions](#5-animations-visual-effects--micro-interactions)
6. [Design System & Theme Tokens](#6-design-system--theme-tokens)

---

## 1. High-Level System Overview

**GrocerFlow** is a full-stack, white-label **WhatsApp Grocery Storefront & Multi-Tenant SaaS Builder** built around four connected workspaces:

1. **Customer Storefront PWA (`/`, `/store`)** — Mobile/tablet/desktop installable grocery shop with a non-offer **New & Fast-Moving** marquee strip, promotional carousel, **26 category aisles across 3 departments**, an **Offer Prices** showcase (currently curated to **15 discounted deals** and **223 regular-price items**), slide-out subcategory drawers, QNAS (Qatar National Address System) address management, and 1-tap **WhatsApp** / **COD** / **Stripe** checkout.
2. **Merchant Dashboard & CMS (`/merchant`)** — Store owner portal with **CategoryManager** (departments, categories, subcategories, products, pricing/offers, variants, stock), **Slide Banners CMS**, **Store Brand Identity** (colors, logos, custom domain DNS binding), **Coupons & Shipping**, **Google Sheets Backend Sync**, and **Built-In AI Writer**.
3. **Real-Time Order Manager (`/orders`)** — Kanban & table operations board (`PENDING_WHATSAPP` → `CONFIRMED` → `OUT_FOR_DELIVERY` → `DELIVERED` / `CANCELLED`) with direct WhatsApp customer follow-up.
4. **Super Admin Portal (`/admin/*`)** — Multi-tenant platform console for tenant provisioning, fresh-store `.env` handover generation, subscription plans, user/staff invitations, analytics, and global DNS/payment settings.

---

## 2. Technology Stack

| Layer | Technologies Used | Purpose |
| :--- | :--- | :--- |
| **Frontend UI** | **React 19** + **TypeScript** (`src/`) | Component UI, SPA routing, React Context state management |
| **Build & Bundling** | **Vite 8** (`@vitejs/plugin-react`) | Fast production builds & asset copying |
| **Styling & Design** | **Tailwind CSS v4** (`@tailwindcss/vite`, `src/index.css`) | Design system tokens, light/dark mode (`class` strategy), utility styling |
| **Typography & Icons** | **Google Fonts** (`Red Hat Text`, `Instrument Sans`, `Red Hat Mono`), **Material Symbols Outlined**, **Lucide React** | Editorial grocery typography + crisp UI iconography |
| **PWA & Offline** | **vite-plugin-pwa** + **Workbox** + dynamic `/api/manifest.webmanifest` | Installable mobile/desktop app, Service Worker caching, offline banner |
| **Backend Server** | **Node.js** + **Express 4** (`server.ts`, `tsx`) | REST APIs, Google GenAI proxy, OAuth Sheets proxy, DNS verification, multi-device sync |
| **Cloud Database & Auth** | **Firebase SDK 13** (Firestore Enterprise DB + Firebase Auth Google Sign-In) | Real-time multi-device catalog/branding/order sync & hardened `firestore.rules` |
| **Google Workspace** | **Google Identity Services (GIS)** + **Google Sheets API v4** (`src/services/googleSheetsWorkspace.ts`) | Client-side OAuth + 6-tab live spreadsheet creation, push, and pull |
| **AI & Maps** | **`@google/genai`** + **`@vis.gl/react-google-maps`** | Server-side AI copywriting, chat, Maps grounding, image generation/editing |
| **Animation Tech** | **CSS `@keyframes`**, **Web Animations API (`element.getAnimations()`)**, `requestAnimationFrame`, Tailwind transitions, **`motion`** package installed | Smooth 60fps infinite marquees, touch-drag scrubbing, Ken Burns hero zoom, progress bars |
| **Testing** | **`node:test` + `tsx`** (`src/utils/*.test.ts`) + **Playwright CLI** | Unit test suite (49 tests) & live headless browser verification |

---

## 3. Subject-by-Subject Architecture & Workflows

### 3.1 Routing & Role-Based Access Control (RBAC)

Implemented in `src/App.tsx` and `src/context/AppStateContext.tsx`:

- **Client-side History API routing** (`window.history.pushState` + `popstate` listener) supporting:
  - `/` & `/store` — Public Customer Storefront PWA
  - `/login` — Staff / Merchant / Super Admin Sign-In, Merchant Registration & Invite Password Setup
  - `/merchant` — Protected (`MERCHANT` or `SUPER_ADMIN`)
  - `/orders` — Protected (`MERCHANT` or `SUPER_ADMIN`)
  - `/admin`, `/admin/users`, `/admin/analytics`, `/admin/settings` — Protected (`SUPER_ADMIN` only)
- **Workspace Isolation**: Stores can run either as the default **Daily Essentials** demo store (`dailyessentials`) or isolated **custom tenant stores** (`isCustomStore = true`) switched from Super Admin or booted fresh via `VITE_FRESH_STORE` env vars (`src/utils/freshStoreConfig.ts`).

---

### 3.2 Multi-Tenant Storefront PWA (`/`, `/store`)

Implemented in `src/pages/StorefrontPwa.tsx` (~5,495 lines):

- **Sticky Store Header**: Dynamic store logo/basket icon, live `OPEN` badge, QNAS delivery address selector button, PWA **Install App** button, **Light/Dark Mode** toggle, and instant live search input.
- **Horizontal Category Story Filter**: Interactive quick filters (`All`, `Produce`, `Dairy & Milk`, `Bakery`, `Snacks`, `Drinks`, `Home & Care`, `Meat & Grill`, `Coffee & Tea`, `Frozen & Ice`, `Organic & Diet`) plus sub-filter chips (`STORY_SUB_MAP`).
- **Aisle Subcategory Drawer**: Clicking any category opens a full interactive product drawer filtered by subcategories with variant/unit info, add-to-cart controls, and stock availability checks.
- **Floating Cart Bar & Bottom Navigation**: Fixed bottom navigation bar (`Shop`, `Orders`, `Cart`, `Account`/`Sign In`) and live floating basket bar showing item count and QAR total.

---

### 3.3 Top Spotlight Strip (New Arrivals & Fast-Moving Quick-Add)

Located at the top of `<main>` (`section[aria-label="New Arrivals and Fast Moving Items"]`):

- **Strict Non-Offer Filter**: Built via `spotlightProducts` `useMemo`. Excludes **every** item with an offer discount (`oldPrice > price`) so only normal-priced items appear.
- **Content Mix**:
  - **NEW** items: Newly created non-offer merchant products + 6 seeded fresh arrivals (e.g., *Olive & Rosemary Sourdough*, *Alpro Unsweetened Almond Milk*, *Organic Free-Range Chicken Breast*, etc.).
  - **FAST** items: Products ranked dynamically by order line-item velocity (`orders`) + 8 fast-moving daily staples (*Whole Organic Pasture Milk*, *Organic Cavendish Bananas*, *Cold-Pressed Orange Juice*, etc.).
- **Dual Interaction on Each Tile**:
  1. **Single-Click `+` Button**: Immediately adds 1 unit to the WhatsApp basket (`adjustBasket(item, 1)`) with `e.stopPropagation()` and live badge count (`1`, `2`, ...).
  2. **Tap Tile Body → Quick-View Modal (`quickViewProduct`)**: Opens a product detail modal showing image, `NEW` / `FAST` tag, category, weight/pack unit, regular price, `- / qty / +` stepper or `Add to Cart` CTA.

---

### 3.4 Offer Prices System (15-Offer Catalog Rule)

Implemented across `src/data/storefrontData.ts`, `src/pages/StorefrontPwa.tsx`, `src/utils/catalogCrud.ts`, `src/utils/firestoreSync.ts`, and `src/context/AppStateContext.tsx`:

- **Catalog Composition**: Out of **238 total products** across 26 aisles, **exactly 15 items** carry offer prices (`oldPrice > price`) and discount badges (`-10%` to `-15%` / `DEAL`), while all remaining **223 items** carry standard single pricing (`oldPrice: null / undefined`).
- **15 Active Offer Items**:
  1. *Baladna Full Cream Fresh Milk* (QAR 13.50 ~~15.00~~)
  2. *Organic Hass Avocados* (QAR 22.00 ~~26.00~~)
  3. *Sweet Red Strawberries* (QAR 25.00 ~~29.00~~)
  4. *Heirloom Vine Tomatoes* (QAR 16.50 ~~19.00~~)
  5. *Pasture-Raised Brown Eggs* (QAR 23.00 ~~27.00~~)
  6. *Authentic Strained Greek Yogurt* (QAR 18.00 ~~21.00~~)
  7. *Artisan Country Sourdough* (QAR 24.00 ~~28.00~~)
  8. *French All-Butter Croissants* (QAR 22.00 ~~26.00~~)
  9. *Halal Tender Chicken Breast Fillet* (QAR 24.00 ~~28.00~~)
  10. *Honey & Pecan Baked Granola* (QAR 24.00 ~~28.00~~)
  11. *Wild Blueberries & Raspberries Mix* (QAR 24.00 ~~28.00~~)
  12. *Qatari Blonde Roast Arabic Coffee with Cardamom* (QAR 34.00 ~~39.00~~)
  13. *Cold-Pressed Valencia Orange Juice* (QAR 18.00 ~~21.00~~)
  14. *Evian Natural Alpine Mineral Water* (QAR 36.00 ~~42.00~~)
  15. *Sea Salt & Black Truffle Kettle Chips* (QAR 14.50 ~~17.00~~)
- **Live Cloud Override Protection**: `sanitizeLegacyCloudSeedProducts()` detects stale pre-update Firestore seed snapshots (`updatedAt <= 2026-12-05T16:25:00Z`) and resets unedited `prd-seed-*` docs to the 15-offer seed, while **preserving** any new offers a merchant deliberately edits later in Merchant Portal.
- **Offer Prices Grid (`section[aria-label="Offer Prices"]`)**: Displays calculated `-% OFF` red badges, red sale price, crossed-out `oldPrice`, story/search filtering, and live `15 offers` counter.

---

### 3.5 Promotional Carousel & 26 Department Shelves

- **Promotional Carousel (`section[aria-label="Promotional Offers"]`)**: Auto-advances every 4 seconds (pauses on mouse hover), supports previous/next arrows and dot indicators, and clicking a slide either applies promo code `FRESH15` (15% off) or opens a target aisle drawer.
- **3 Departments / 26 Grocery Aisles**:
  - *Fresh & Daily Staples* (8 aisles: Milk, Fruits & Vegetables, Dairy & Eggs, Bakery, Fresh Chicken & Meat, Breakfast Food, Delicatessen, Organic & Special Diet)
  - *Pantry, Snacks & Drinks* (9 aisles: Frozen Food, Icecream, Coffee & Tea, Beverages, Water & Ice, Snacks & Candy, Cooking & Baking, Condiments, Canned & Jarred Food)
  - *Home, Care & Essentials* (9 aisles: Baby, Personal Care, Pharmacy, Household Essentials, Cleaning & Laundry, Kitchen Utensils, Disposables, Pet Care, Electronics)
- **Snoonu-Style Alternating Marquee Shelves**: Even-indexed departments scroll Left-to-Right (`gf-marquee-ltr`), odd-indexed scroll Right-to-Left (`gf-marquee-rtl`), with left/right nudge arrow buttons and mobile touch-drag scrubbing.

---

### 3.6 Shopping Cart, Promo Codes, QNAS Addresses & WhatsApp Checkout

- **Basket & Pricing Engine**: Real-time subtotal, promo code validation (`FRESH15`, `WELCOME5`, plus custom merchant coupons), delivery window selector (Standard QAR 5 / Priority QAR 10 / Free over threshold), and net QAR total.
- **QNAS Address System**: Qatar National Address System form (`Zone`, `Street`, `Building`, `Area`, `Unit`, `Home/Work/Family` label, delivery notes), cached per shopper phone (`gf_customer_addresses_vphone_v1`) and synced to `/api/store-sync/customer-profile`.
- **Order Submission & WhatsApp Deep-Linking** (`src/utils/whatsappOrder.ts`):
  - Generates timestamped order number (`#ORD-HHMM-DDMM`).
  - Saves order to local state, Firestore (`syncNewOrderToFirestore` if verified), and backend `/api/store-sync/order`.
  - Formats structured WhatsApp receipt via store `orderTemplate` and opens `https://wa.me/...` (or lets shopper share basket list with family/friends via `formatShareBasketMessage`).
  - Supports **WhatsApp**, **COD (Cash on Delivery)**, and **Card/Stripe** channel labeling.

---

### 3.7 Shopper Authentication, Saved Profiles & Order Tracking

- **Multi-Method Shopper Auth**:
  - Mobile Number + 4-digit PIN (`/api/store-sync/customer-signup` & `/api/store-sync/customer-login` using Node `scryptSync` + `timingSafeEqual` salted password hashing)
  - Email + Password
  - Google Sign-In (`signInWithPopup` + `/api/store-sync/customer-google`)
- **Account & Order Tracking Screens**: View/edit saved profile, manage QNAS addresses, view payment cards, and track order progression live across `PENDING_WHATSAPP`, `CONFIRMED`, `OUT_FOR_DELIVERY`, and `DELIVERED`.

---

### 3.8 Merchant Dashboard & Catalog CMS (`/merchant`)

Implemented in `src/pages/MerchantDashboard.tsx` and `src/components/CategoryManager.tsx`:

- **Onboarding Checklist**: 4-step interactive checklist tracking store identity, theme, catalog, and WhatsApp readiness.
- **Tab 1 — `CategoryManager`**:
  - Manage **Departments**, **Categories**, **Subcategories**, and **Products**.
  - Inline quick-edit pricing (`basePrice`, `oldPrice` for offers, `stock`, `available` toggle), bulk search/category filtering, variant tags, origin/nutrition notes, and image uploads/URLs.
- **Tab 2 — `Slide Banners CMS`**: Create, toggle active/inactive, edit, and delete hero promotional banners.
- **Tab 3 — `Store Brand Identity`**:
  - Live store name, tagline, currency (`QAR`, `USD`, etc.), WhatsApp/support phones, address, opening hours, free delivery threshold, custom WhatsApp order template.
  - Brand color pickers + 6 preset palettes (`GrocerFlow Emerald`, `Fresh Olive`, `Ocean Market`, etc.) with automatic WCAG contrast calculation (`getReadableContrastColor`).
  - Logo/Favicon/App Icon uploaders & **Custom Domain DNS Connection**.
- **Tab 4 — `Coupons & Shipping`**: Create/toggle promo coupons and local delivery zones/rates.
- **Cloud Sync Button (`syncWorkspaceToCloudNow`)**: Manually pushes full workspace snapshot to Firebase Firestore when signed in with Google.

---

### 3.9 Real-Time Order Manager (`/orders`)

Implemented in `src/pages/OrderManager.tsx`:

- **Dual View Modes**: 4-column **Kanban Board** (`PENDING_WHATSAPP`, `CONFIRMED`, `OUT_FOR_DELIVERY`, `DELIVERED`, plus `CANCELLED` when present) and filterable **Data Table**.
- **1-Click Status Transitions**: `Confirm Order` → `Dispatch for Delivery` → `Mark Delivered` (or `Cancel` / `Reopen`), syncing immediately to local state, `/api/store-sync/order-status`, and Firestore (`syncOrderStatusToFirestore`).
- **WhatsApp Customer Chat Modal**: Compose and launch pre-filled WhatsApp status updates straight to the shopper's phone.

---

### 3.10 Super Admin Portal (`/admin`, `/admin/users`, `/admin/analytics`, `/admin/settings`)

- **`SuperAdminPortal.tsx`**:
  - **Tenant Directory**: Create, edit, suspend/activate, or delete tenant grocery stores; switch live into any tenant workspace (`switchStoreWorkspace`).
  - **Fresh Store `.env` Handover Modal**: Generates ready-to-deploy `.env` configuration (`VITE_FRESH_STORE=true`, store slug, domain, currency, WhatsApp, admin credentials).
  - **Subscription Plans**: Manage *Starter*, *Pro*, and *Enterprise* tiers.
  - **Admin Cleanup**: Remove test/keyword stores from Firestore (`cleanupStoreByKeywordInFirestore`).
- **`UserManagement.tsx`**: Manage Super Admins, Merchants, Staff, and Customer accounts; generate invite links (`?invite=...&email=...`) for staff password onboarding.
- **`AnalyticsReports.tsx`**: Cross-tenant revenue, order volume, channel breakdown (`WhatsApp` / `COD` / `Stripe`), and range filters.
- **`SystemSettings.tsx`**: Global platform name, root domain, CNAME target, wildcard subdomains, dynamic PWA manifests, SMTP config, and payment gateway toggles.

---

### 3.11 Firebase Firestore Cloud Sync & Security Rules

Implemented in `src/firebase.ts`, `src/utils/firestoreSync.ts`, `src/utils/firestorePayloads.ts`, and `firestore.rules`:

- **Named Enterprise Firestore Database**: `ai-studio-storefrontgrocer-dfcc3038-cc9c-4095-9bf4-6dfd7c1c41d4` (loaded from `firebase-applet-config.json`).
- **Firestore Collections**:
  - `stores/{storeId}` (+ subcollections `departments`, `categories`, `products`, `banners`, `coupons`, `shippingMethods`, `orders`)
  - `tenants/{tenantId}`
  - `domainBindings/{domainKey}`
  - `platformUsers/{uid}`
  - `admins/{uid}`
  - `systemSettings/global`
  - `test/connection` (startup health check)
- **Hardened Security Rules (`firestore.rules`)**:
  - Global deny-by-default fallback.
  - Strict field allowlists (`hasAll` / `hasOnly`), string length bounds, numeric clamping (`stock <= 1,000,000`), and `serverTimestamp()` enforcement (`incoming().createdAt == request.time`).
  - Public `isPublic == true` catalog reads vs. verified Google-authenticated owner/admin writes (`email_verified == true`).
- **Real-Time & Background Sync**:
  - `subscribeToPublicStorefront()` attaches live `onSnapshot` listeners for unauthenticated shoppers and merchants.
  - 60-second silent background pull (`shouldRunBackgroundPull()` in `src/utils/backgroundSync.ts`) refreshes storefront data when tab is visible and online.

---

### 3.12 Backend Server Sync (`/api/store-sync/*`) & LocalStorage Hydration

Implemented in `server.ts` and `src/utils/storeSync.ts`:

- **Purpose**: Enables instant cross-device & cross-tab syncing even before/without Google Firebase sign-in.
- **Persistence**: Server stores JSON state (`gf_store_sync_state_v1.json`) in memory + disk for customer accounts (with salted `scrypt` PIN/password hashes), saved QNAS addresses, orders, order status updates, catalog price/offer edits, and deleted product IDs.
- **Fast Sync Loop**: Polls `/api/store-sync/pull` every 15 seconds, on window focus, and on `visibilitychange`, plus listens to browser `storage` events for instant multi-tab sync.
- **Conflict Resolution**: `mergeSyncedCatalogProducts()` and `mergeCloudCatalogWithLocalEdits()` compare local edit timestamps (`gf_catalog_sync_ts_v1`) against remote timestamps so newer edits never get clobbered.

---

### 3.13 Google Sheets Two-Way Catalog & Order Sync

Implemented in `src/components/GoogleSheetsBackendManager.tsx`, `src/services/googleSheetsWorkspace.ts`, `src/utils/sheetWorkbook.ts`, and `server.ts`:

- **6-Tab Workbook Schema (`SHEET_BACKEND_TABS`)**:
  1. `Products_Catalog` (SKU, Name, Department, Category, Subcategory, Variants, Price, Old Price, Badge, Stock, Available, Origin, Nutrition Note, Image URL, Description)
  2. `Departments`
  3. `Categories`
  4. `Subcategories`
  5. `Orders`
  6. `Store_Settings`
- **Two Modes**:
  1. **Public CSV / Published Sheet Sync** (`/api/sync-google-sheet`, SSRF-safe URL validator `isSafeSheetFetchUrl`, plus demo CSV `/api/google-sheet-demo.csv`).
  2. **Authenticated Google Workspace OAuth Mode** (`https://www.googleapis.com/auth/spreadsheets` & `drive.file` scopes):
     - **Create Store Sheet** (`POST /api/google-sheets/create`) — Auto-creates and populates a formatted 6-tab Google Sheet in the merchant's Google Drive.
     - **Push Live Data** (`POST /api/google-sheets/push`) — Exports current catalog, orders, and settings to the linked spreadsheet.
     - **Pull Sheet Changes** (`POST /api/google-sheets/pull`) — Imports merchant edits back into GrocerFlow (`upsertCatalogFromSheet`).
  - **Excel / XML Export**: `buildSpreadsheetMlWorkbook()` exports all 6 tabs offline as `.xml` / SpreadsheetML or `.csv`.

---

### 3.14 Custom Domain DNS Verification & Dynamic PWA Manifests

Implemented in `server.ts` and `src/utils/customDomain.ts`:

- **DNS Resolution Edge Info (`GET /api/domains/edge-info`)**: Uses `dns.resolve4` to inspect live edge IPs and CNAME targets.
- **Live Domain Verification (`POST /api/domains/verify`)**: Concurrently runs Node `dns.resolveCname`, `dns.resolve4`, `dns.resolve6`, and `dns.resolveTxt` (checking both root and `_grocerflow-verify.<domain>` TXT tokens) across apex and `www.` hostnames.
- **Domain Binding Routing**: Verified domains automatically register in Firestore `domainBindings/{domainKey}` so visitors hitting a custom domain automatically resolve to the right tenant store (`resolveStoreIdByDomainFromFirestore`).
- **Dynamic Per-Tenant PWA Manifest (`GET /api/manifest.webmanifest` & `/api/manifest/:slug`)**: Dynamically serves store name, theme color, icons, and description per tenant.

---

### 3.15 AI Content & Studio Integrations (`@google/genai`)

All AI calls run securely on the Express backend (`server.ts`) using `process.env.GEMINI_API_KEY`:

1. **Built-In AI Writer (`src/components/AiWriterModal.tsx` → `POST /api/ai-writer`)**:
   - Available inside **Merchant Dashboard** (floating bottom-left button).
   - Generates concise 1–2 sentence storefront product descriptions in **English**, **Arabic**, or **Spanish** (`Medium` or `High` creativity) using `gemini-4-hydrogen` with low thinking latency, and inserts copy directly into any product.
2. **Gemini & Maps Studio (`src/components/GeminiMapsStudio.tsx`)** *(module present in codebase; currently hidden in `StorefrontPwa.tsx` via `className="hidden"`)*:
   - **Multi-Turn Chat (`POST /api/gemini/chat`)**: Supports selecting between 4 Gemini models (`gemini-4-hydrogen`, `gemini-3.1-flash-lite`, `gemini-4-neon`, `gemini-4-carbon`) with role presets (Grocery Concierge, Merchant Strategist, Cold-Chain Planner).
   - **Google Maps Platform + Grounding (`POST /api/gemini/maps-grounding`)**: Interactive `@vis.gl/react-google-maps` map picker + coordinate-grounded place queries (`tools: [{ googleMaps: {} }]`).
   - **Image Studio (`POST /api/gemini/image-studio`)**: Create or edit product/banner photography (`gemini-nano-banana-2.1`) with custom aspect ratios (`1:1`, `16:9`, etc.) and resolutions (`1K`, `2K`, `4K`).

---

### 3.16 Progressive Web App (PWA), Offline Support & Auto-Update

Implemented in `vite.config.ts`, `src/components/PWAInstallButton.tsx`, `src/utils/pwaInstall.ts`, `src/utils/pwaPromptBridge.ts`, and `src/utils/pwaManifest.ts`:

- **Workbox Service Worker**: Precaches JS, CSS, HTML, icons, and fonts (`CacheFirst` for Google Fonts, `NetworkOnly` for `/api/*` sync & OAuth endpoints) with `registerType: 'autoUpdate'`, `skipWaiting: true`, and `clientsClaim: true`.
- **Cross-Platform Install Flow**:
  - Intercepts `beforeinstallprompt` on Chrome/Edge/Android (`pwaPromptBridge.ts`).
  - Detects device form factor (`ios-phone`, `ios-tablet`, `android`, `desktop`) via `detectDeviceFormFactor()`.
  - Shows a timed auto-install banner after 10 seconds (`AUTO_PWA_PROMPT_DELAY_MS`) with dismissal cooldown (`PWA_DISMISS_STORAGE_KEY`), plus step-by-step iOS/iPadOS Safari "Share → Add to Home Screen" instructions (`PWAInstallGuideModal`).
- **Offline Indicator**: Real-time `navigator.onLine` listener displaying a non-intrusive offline status bar when disconnected.

---

## 4. Complete Function & API Reference

### 4.1 Global State Actions (`src/context/AppStateContext.tsx`)

| Category | Key Functions / Methods |
| :--- | :--- |
| **Navigation & UI** | `navigate(to)`, `toggleTheme()`, `showToast(msg)` |
| **Auth & Onboarding** | `signInWithGoogle()`, `loginWithCredentials()`, `loginWithMultiMethod()`, `registerMerchantAccount()`, `completeInvitedUserPassword()`, `logout()`, `toggleOnboardingStep(id)` |
| **Workspace Isolation** | `switchStoreWorkspace(store, targetRoute)`, `restoreDailyEssentialsStore(targetRoute)`, `syncWorkspaceToCloudNow()` |
| **Catalog Hierarchy** | `addDepartment()`, `updateDepartment()`, `deleteDepartment()`, `addCategory()`, `updateCategory()`, `deleteCategory()`, `addSubcategory()`, `renameSubcategory()`, `deleteSubcategory()` |
| **Products & Sync** | `addProduct()`, `updateProduct()`, `updateProductPricingAvailability()`, `deleteProduct()`, `upsertProductsFromSheet()`, `upsertCatalogFromSheet()`, `saveSheetSyncConfig()` |
| **Branding & Domains** | `saveBranding()`, `connectCustomDomain()`, `disconnectCustomDomain()`, `addBanner()`, `updateBanner()`, `deleteBanner()`, `addCoupon()`, `toggleCoupon()`, `addShippingMethod()`, `updateShippingMethod()`, `deleteShippingMethod()` |
| **Orders & Customers** | `createStoreOrder()`, `updateOrderStatus()`, `registerOrSyncStoreCustomer()`, `toggleStoreCustomerStatus()`, `deleteStoreCustomer()`, `syncStoreOrdersAndProfilesNow()` |
| **Super Admin** | `addTenant()`, `updateTenant()`, `toggleTenantStatus()`, `deleteTenant()`, `addPlan()`, `updatePlan()`, `inviteUser()`, `toggleUserStatus()`, `updateSystemSettings()` |

### 4.2 Catalog CRUD & Hydration Utilities (`src/utils/catalogCrud.ts`)

- `createCatalogCategory()`, `updateCatalogCategory()`, `validateAndUpdateCatalogCategory()`, `deleteCatalogCategory()`, `deleteCatalogCategoryWithProducts()`
- `addSubcategoryToCategory()`, `renameSubcategoryInCategory()`, `removeSubcategoryFromCategory()`
- `getSubcategoriesForCategory()`, `ensureCategoryAndSubcategoryHierarchy()`
- `updateProductPricingAndAvailability()`, `formatCatalogPriceInput()`, `parseCatalogPriceNumber()`
- `mergeSyncedCatalogProducts()` — Timestamp-based reconciliation between local edits and server `/api/store-sync` updates
- `mergeCloudCatalogWithLocalEdits()` — Guards unverified local price edits against stale Firestore snapshots
- `sanitizeLegacyCloudSeedProducts()` — Strips pre-15-offer legacy seed discounts from unedited Firestore `prd-seed-*` docs while preserving newer edits

### 4.3 Firestore Sync & Payloads (`src/utils/firestoreSync.ts`, `firestorePayloads.ts`)

- **Auth / Permissions**: `isFirebaseVerifiedSession()`, `isFirebaseBootstrappedAdmin()`, `isCurrentUserAdminInFirestore()`, `canCurrentUserWriteStoreInFirestore()`
- **Readers & Subscriptions**: `resolveStoreIdByDomainFromFirestore()`, `pullPublicStorefrontFromFirestore()`, `pullStoreOrdersFromFirestore()`, `subscribeToPublicStorefront()`, `subscribeToStoreOrders()`, `fetchAllTenantsForAdminFromFirestore()`
- **Writers & Deletes**: `ensureStoreExistsInFirestore()`, `syncStoreBrandingToFirestore()`, `syncDepartmentToFirestore()`, `deleteDepartmentFromFirestore()`, `syncCategoryToFirestore()`, `deleteCategoryFromFirestore()`, `syncProductToFirestore()`, `deleteProductFromFirestore()`, `syncBannerToFirestore()`, `deleteBannerFromFirestore()`, `syncCouponToFirestore()`, `syncShippingMethodToFirestore()`, `deleteShippingMethodFromFirestore()`, `syncNewOrderToFirestore()`, `syncOrderStatusToFirestore()`, `syncTenantToFirestore()`, `deleteTenantFromFirestore()`, `cleanupStoreByKeywordInFirestore()`, `syncSignedInUserProfile()`, `syncSystemSettingsToFirestore()`
- **Payload Builders (`firestorePayloads.ts`)**: `sanitizeDocId()`, `toDomainBindingKey()`, `clampStr()`, `clampNonEmptyStr()`, `sanitizeUrlForFirestore()`, `sanitizeStringList()`, and `build*CreatePayload` / `build*UpdateFields` for every collection (strictly matching `firestore.rules`).

### 4.4 WhatsApp, Store Sync, PWA, Domain & Workbook Utilities

- **`whatsappOrder.ts`**: `sanitizeWhatsAppPhone()`, `formatWhatsAppOrderMessage()`, `buildWhatsAppOrderUrl()`, `formatShareBasketMessage()`, `buildShareBasketWhatsAppUrl()`, `generateOrderNumber()`
- **`storeSync.ts`**: `normalizePhoneKey()`, `formatQatarPhoneDisplay()`, `mergeOrdersLists()`, `mergeStoreCustomersLists()`
- **`authCredentials.ts`**: `normalizeLoginEmail()`, `normalizeLoginPhone()`, `formatLoginPhone()`, `findPlatformUserByIdentifier()`
- **`customDomain.ts`**: `normalizeDomainInput()`, `isValidHostname()`, `stripWwwPrefix()`, `isApexDomain()`, `buildDnsInstructions()`
- **`brandColor.ts`**: `normalizeHexColor()`, `isValidHexColor()`, `getReadableContrastColor()` (WCAG luminance contrast)
- **`pwaInstall.ts` / `pwaPromptBridge.ts` / `pwaManifest.ts`**: `detectDeviceFormFactor()`, `shouldShowAutoInstallPrompt()`, `getPlatformInstallInstructions()`, `capturePWABeforeInstallPrompt()`, `buildPwaManifest()`
- **`sheetWorkbook.ts`**: `parseCsvLine()`, `parseCsvTable()`, `build*SheetRows()`, `parse*SheetRows()`, `buildSpreadsheetMlWorkbook()`
- **`logger.ts`**: Structured environment-aware event/auth/transition logger (`sanitizeLogDetails()` redacting passwords & tokens)

### 4.5 Express Backend API Routes (`server.ts`)

| Method & Endpoint | Function |
| :--- | :--- |
| `GET /api/domains/edge-info` | Resolves server host & DNS A-record edge IPs for CNAME/A setup |
| `POST /api/domains/verify` | Verifies custom domain CNAME, A/AAAA, and `_grocerflow-verify` TXT records |
| `GET /api/google-sheet-demo.csv` | Serves sample grocery CSV catalog for testing sheet sync |
| `POST /api/sync-google-sheet` | Fetches & parses published Google Sheet CSV (with SSRF protection) |
| `POST /api/ai-writer` | Generates multilingual product descriptions via `gemini-4-hydrogen` |
| `POST /api/gemini/chat` | Multi-turn Gemini chat supporting 4 model tiers |
| `POST /api/gemini/maps-grounding` | Place search & review snippets grounded via Google Maps tool |
| `POST /api/gemini/image-studio` | Image creation/editing via `gemini-nano-banana-2.1` |
| `POST /api/google-sheets/create` | Creates a 6-tab Store Google Sheet using user OAuth Bearer token |
| `POST /api/google-sheets/push` | Pushes live catalog, orders & settings to linked Google Sheet |
| `POST /api/google-sheets/pull` | Pulls updated tabs from Google Sheet back into the app |
| `POST /api/auth/register`, `POST /api/auth/login` | Merchant/platform credential registration & verification |
| `GET /api/store-sync/pull` | Pulls shared orders, customers, profiles & catalog overrides per store |
| `POST /api/store-sync/customer-signup` / `customer-login` / `customer-google` | Shopper mobile PIN, email & Google auth with salted `scrypt` hashing |
| `POST /api/store-sync/customer-profile` / `customer-status` / `customer-delete` | Saves shopper profile/QNAS addresses and merchant customer moderation |
| `POST /api/store-sync/order` / `order-status` | Cross-device order creation & Kanban status updates |
| `POST /api/store-sync/catalog-product` / `catalog-product-delete` | Cross-device product price/offer overrides & deletions |
| `GET /api/manifest.webmanifest` & `/api/manifest/:slug` | Serves dynamic per-store W3C Web App Manifest JSON |

---

## 5. Animations, Visual Effects & Micro-Interactions

All custom CSS keyframes and animation utilities are defined in `src/index.css` and `src/pages/StorefrontPwa.tsx`:

1. **Dual-Direction Infinite Marquee (`gfMarqueeRtl` & `gfMarqueeLtr`)**:
   - Used in the **Top Spotlight Strip** (`.gf-marquee-rtl`, 14 unique tiles duplicated seamlessly for infinite loop) and the **3 Department Category Shelves** (alternating `ltr` / `rtl` per department).
   - Runs at GPU-accelerated `translate3d(-50%, 0, 0)` over `--gf-marquee-duration` (`34s linear infinite`, `will-change: transform`).
   - **Auto-Pause on Hover & Keyboard Focus**: `.gf-scroll-strip:hover .gf-marquee-track` and `.gf-scroll-strip:has(:focus-visible) .gf-marquee-track` set `animation-play-state: paused` so clicking any product or `+` button is effortless.
2. **Programmatic Web Animations API Scrubbing & Touch Drag (`nudgeMarqueeTrack`)**:
   - Clicking `<` / `>` shelf arrows reads `track.getAnimations()[0]` and animates `anim.currentTime` with a **cubic ease-out curve** (`1 - Math.pow(1 - progress, 3)`) over `240ms` via `window.requestAnimationFrame`.
   - Mobile horizontal swipes (`handleMarqueeTouchStart` / `handleMarqueeTouchMove`) scrub `anim.currentTime` in real time synced to finger `dx` deltas.
3. **Hero Banner Ken Burns Zoom (`heroKenBurns`)**:
   - Active carousel slide image subtly zooms and pans (`scale(1)` → `scale(1.06) translate3d(-1%, -0.5%, 0)` over `12s ease-in-out infinite`) using `.hero-ken-burns`.
4. **Carousel Track Slide & Linear Progress Bar (`slideProgressBar`)**:
   - Horizontal slide container transitions smoothly with `transition-transform duration-500 ease-out` (`translateX(-activeSlide * 100%)`).
   - Bottom progress bar (`.slide-progress-fill`) scales horizontally from `scaleX(0)` to `scaleX(1)` over `4s linear` synced to the auto-advance timer (pauses on hover).
5. **PWA App Install Button Shimmer & Glow Pulse (`pwaGlowPulse` + `pwaLightSweep`)**:
   - `.pwa-light-loop` combines an emerald gradient pulse (`background-position` + glowing emerald `box-shadow` over `2.4s`) with an angled `::after` white light sweep (`translateX(-140%) skewX(-20deg)` → `240%` over `2.2s`).
6. **Tactile Card & Button Micro-Interactions**:
   - Product card images scale smoothly on hover (`group-hover:scale-105 transition-transform duration-300`).
   - Action buttons (`+`, `Add`, `View Cart`, category cards) apply springy press feedback (`active:scale-90` / `active:scale-95` / `active:scale-[0.97]`).
   - Backdrop-blurred sticky header, drawers, and modals (`backdrop-blur-md` / `backdrop-blur-xs`).

---

## 6. Design System & Theme Tokens

Defined in `src/index.css` (`@theme`) and dynamically overridden per tenant in `AppStateContext.tsx`:

- **Dynamic CSS Variables**: Store branding (`primaryColorLight`, `primaryColorDark`, `accentColor`) dynamically updates `--color-light-primary`, `--color-dark-primary`, `--color-light-primary-container`, contrast ink tokens (`--color-light-on-primary`, etc.), `<meta name="theme-color">`, favicon, and Apple touch icon at runtime.
- **Font Hierarchy**:
  - `--font-display` / `--font-headline`: `"Red Hat Text"` (bold storefront headers & product titles)
  - `--font-title` / `--font-body` / `--font-label`: `"Instrument Sans"` (clean readable body copy & controls)
  - `--font-mono`: `"Red Hat Mono"` (prices in `QAR`, order IDs, SKUs, discount badges, timestamps)
- **Dark Mode**: Class-based `@custom-variant dark (&:where(.dark, .dark *));` persisted in `localStorage` (`grocerflow-theme`).
