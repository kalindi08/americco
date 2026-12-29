# Client and product requirement inventory

## 29 December 2026 · Public catalogue and sales enquiries

The owner authorised the public itinerary release, enquiry intake and the initial sales account. The three operator brochures include adult and child rates. Confirm dates and prices by quote. [Evidence](handoffs/cursor.md#public-catalogue-and-sales-enquiries).

## 29 December 2026 · Phase 9.2 motion polish

CLIENT-P9-2 is IMPLEMENTED locally. Office country selection now reveals the panel. Owner review remains open. [Report](PHASE_9_2_MOTION.md). Phase 9.3 was not started.

## 29 December 2026 · Americco pilgrimage brochures

Owner supplied Baitul Muqaddas Ziyarat, Holy Land Pilgrimage and Holy Land with Petra PDFs for website integration. Keep the two 10-day tours and the 11-day route distinct, including their different rates and inclusions. [Evidence](handoffs/cursor.md#americco-pilgrimage-brochures).

## 29 December 2026 · Responsive UI review

The owner supplied 18 desktop and phone references. The authorized changes cover the nine matched views, dock clearance and the two footer text changes. Preserve the existing homepage planner, hero, preloader, marquees and Featured Destinations. [Report and local evidence](UI_REFERENCE_REVIEW.md).

28 December 2026. The four supplied images govern the homepage planner. Verified the scoped interactions, layout and reduced motion in Chrome. No change to the broader phase status. [Planner evidence](handoffs/cursor.md#four-service-planner).

28 December 2026. Three additional local verifications cover flight destination refresh, interior navigation and directory transitions. [Interior review](handoffs/cursor.md#interior-review-and-local-approval).

28 December 2026. The owner requested all holiday prices in INR per person. Verified on 200 research itineraries and six samples. Comparisons remain indicative. [INR evidence](handoffs/cursor.md#per-person-inr-comparisons).

27 December 2026. Owner requested visibility for all research packages including Jerusalem on the local site. Implemented and verified with labelled market comparisons and existing enquiry options. [Local storefront evidence](handoffs/cursor.md#local-storefront-catalogue).

27 December 2026. CP7-01 now shows confirmed membership names. CP7-07 remains open for branded artwork. The owner chose to retain existing Call and WhatsApp alternatives under CP4-13. All 200 research drafts have pricing evidence for review. [Catalogue report](PACKAGE_CATALOGUE_REPORT.md) and [handoff](handoffs/cursor.md#market-research-and-photo-credits).

**26 December 2026 · Catalogue pilot and FastMyTrip discovery.** See [session evidence](handoffs/cursor.md#active-work).

**Last updated:** 29 December 2026<br>
**Checkout:** `C:\Projects\americco` on `main` `d7f35d0`<br>
**Live site:** `741ab82`

This file is the requirement inventory. [TASKS.md](TASKS.md) remains the engineering backlog and ID registry. Missing client facts stay in [reports/client-requirements.md](reports/client-requirements.md). Do not treat this inventory as launch approval.

## Status rules

- **VERIFIED** means recorded tests or owner acceptance exist.
- **IMPLEMENTED** means the local code or page exists and still needs owner review or a later verification pass.
- **PARTIAL** means some acceptance is met and unfinished work remains.
- **BLOCKED** stays in the completion denominator.
- **NOT APPLICABLE** is excluded from the denominator.
- Client Phase 1–8 **PASS** maps to **VERIFIED**. Phase 9.1 **PASS** also maps to **VERIFIED** for that local audit item. Neither mapping means the live site or production launch is complete.

## Completion snapshot

Counted from the 256 inventory rows below on 28 December 2026. One row is NOT APPLICABLE and is excluded. BLOCKED, PARTIAL, IMPLEMENTED, NOT STARTED and DEFERRED stay in the denominator.

| Scope | VERIFIED | Denominator | Percent |
| --- | ---: | ---: | ---: |
| All inventoried requirements | 126 | 255 | 49.4% |
| Homepage | 5 | 10 | 50.0% |
| Catalog | 35 | 55 | 63.6% |
| Destinations | 9 | 14 | 64.3% |
| Flights | 2 | 5 | 40.0% |
| Enquiry | 10 | 14 | 71.4% |
| Admin | 2 | 12 | 16.7% |
| Dock and footer | 37 | 45 | 82.2% |
| Integrations | 0 | 17 | 0.0% |
| Security and operations | 2 | 16 | 12.5% |
| Production | 7 | 29 | 24.1% |
| Discovery and design | 0 | 6 | 0.0% |
| Inner pages | 17 | 23 | 73.9% |
| Deferred growth | 0 | 9 | 0.0% |

Status counts: VERIFIED 126, PARTIAL 57, BLOCKED 26, NOT STARTED 25, IMPLEMENTED 14, DEFERRED 7, NOT APPLICABLE 1.

Future client items recorded separately and excluded from the 255-row inventory: Visa services, Attestation, Group and fixed departures, Offers and carousel, Slot booking, FastMyTrip live integration.

These figures do not reuse the Phase 1–8 figure of 62/74 = 83.8% or the Phase 9.1 figure of 31/38 = 81.6%, because those reports excluded BLOCKED items.

## 1. PRD functional requirements

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| FR-01 | homepage | PARTIAL | WEB-01, WEB-02 | Responsive homepage at 320–1920 with keyboard and touch. Local homepage checks exist. Full product and device QA remain open. |
| FR-02 | destinations | PARTIAL | WEB-03, GEO-01 | Destination discovery with filters and empty states. Drafts exist. Zero countries are published. |
| FR-03 | catalog | PARTIAL | WEB-03, API-01 | Published packages with slug, photos, duration and status. Six labelled samples are public. Verified prices are absent. |
| FR-04 | catalog | PARTIAL | WEB-04 | Package detail with itinerary and honest CTA. Price basis and inclusions wait on verified data. |
| FR-05 | catalog | PARTIAL | WEB-05, API-01 | Unsupported services stay hidden or enquiry-only. Admin publish exists locally for packages. |
| FR-06 | flights | PARTIAL | WEB-05, LEAD-01 | Search forms validate dates and party locally. Hotels and Bus remain planning previews. |
| FR-07 | integrations | BLOCKED | BOOK-02, PARTNER-01 | Review and FastMyTrip handoff. Public discovery recorded. No approved partner contract. Live handoff off. |
| FR-08 | integrations | BLOCKED | BOOK-01, BOOK-05 | Handoff idempotency. Partner sessions are not available. |
| FR-09 | integrations | PARTIAL | BOOK-05, LEAD-01 | Failure, retry or enquiry path. Enquiry exists locally. Partner failure handling does not. |
| FR-10 | enquiry | PARTIAL | LEAD-01 | Enquiry capture, spam controls and stored success/error states. Local only. Production collection is off. |
| FR-11 | admin | PARTIAL | CMS-01, CMS-02 | CMS for content, images, drafts and publish. Local package and destination review exists. Create, blog and media upload do not. |
| FR-12 | admin | PARTIAL | LEAD-02 | Enquiry admin with masked contacts. Local masked queue exists. Assignment, export and deletion do not. |
| FR-13 | production | PARTIAL | WEB-07, SEO-01 | SEO, canonical, sitemap and robots. Preview is noindex. Legacy redirects are unfinished. |
| FR-14 | production | NOT STARTED | QA-01, OBS-01 | Analytics for search, CTA, enquiry and handoff without raw contact data. |
| FR-15 | security | PARTIAL | DATA-PRIV, SEC-KEY-01 | Privacy and security. Local field encryption exists. Privacy notice, KMS and retention approval remain open. |
| FR-16 | admin | IMPLEMENTED | AUTH-01 | Staff MFA, sessions, RBAC and audit. Local worktree only. Not on `main` or the live site. |
| FR-17 | deferred | DEFERRED | AUTH-02 | Optional Google customer login. Guest booking remains required. |
| FR-18 | integrations | BLOCKED | BOOK-06 | Parent booking status. Browser return must never confirm a booking. |
| FR-19 | catalog | PARTIAL | CMS-01, WEB-04 | Content integrity for prices, claims and licensed images. Samples are labelled. Commercial facts are unpublished. |
| FR-20 | production | PARTIAL | INF-04, OPS-01, OBS-01 | Health, backup, restore, rollout and rollback. Preview deploy exists. Off-site backups and monitoring remain open. |

## 2. Discovery, design and foundation

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| DISC-01 | integrations | BLOCKED | DISC-01 | FastMyTrip owner, API docs, sandbox and approved fallback. |
| DISC-02 | production | PARTIAL | DISC-02 | Legacy URL, content, media and access inventory. |
| DISC-03 | integrations | PARTIAL | DISC-03 | MVP service matrix and authoritative pricing or support. |
| DISC-04 | production | NOT STARTED | DISC-04 | Hosting budget, traffic, region, RPO/RTO and managed vs VPS. |
| DISC-05 | production | NOT STARTED | DISC-05 | Privacy, retention, merchant responsibility and disclosures. |
| DISC-06 | discovery | PARTIAL | DISC-06 | Proposal acceptance and open decisions. |
| UX-01 | discovery | PARTIAL | UX-01 | Final logo, content voice, photography rights and reference use. Palette and type are approved. |
| UX-02 | discovery | PARTIAL | UX-02 | Sitemap and flows for search, detail, enquiry, handoff and admin. |
| UX-03 | discovery | PARTIAL | UX-03 | Homepage accepted at 320–1920. Remaining layouts still need owner review. |
| UX-04 | discovery | PARTIAL | UX-04 | Tokens, focus, contrast and navigation variants beyond the homepage. |
| UX-05 | discovery | PARTIAL | UX-05 | Planner, recovery, keyboard flow and unavailable-service prototypes. |
| INF-01 | security | VERIFIED | INF-01 | Monorepo, README, pinned apps and local clean-run evidence. |
| INF-02 | security | VERIFIED | INF-02 | Compose Postgres, Redis, API, web and worker with health checks. |
| INF-03 | production | PARTIAL | INF-03 | Baseline CI. Local scans passed. Hosted CI and branch protection are unverified. |
| INF-04 | production | PARTIAL | INF-04 | Live noindex preview on the VPS. Off-site backups, KMS and monitoring remain open. |
| PARTNER-POC | integrations | BLOCKED | PARTNER-POC | Capability flags, adapter and one approved sandbox or link proof. |
| DATA-01 | admin | PARTIAL | DATA-01 | Catalogue, enquiry, staff and later local migrations through `0015`. Restore strategy is incomplete. |
| COORD-01 | production | VERIFIED | COORD-01 | Sole-agent protocol, worktrees and handoff files. |

## 3. Public frontend, catalog and destinations

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| WEB-01 | homepage | PARTIAL | WEB-01 | Token system, shared components, nav, footer and 320 px shell. |
| WEB-02 | homepage | PARTIAL | WEB-02 | Homepage hero, services, destinations and packages with approved information only. |
| API-01 | catalog | PARTIAL | API-01 | Published read APIs with filters. Offers and blog remain unfinished. |
| WEB-03 | catalog | VERIFIED | WEB-03 | Destination and holiday listing/detail for labelled samples. |
| WEB-04 | catalog | PARTIAL | WEB-04 | Holiday detail itinerary accepted. Price and commercial CTA wait on verified data. |
| WEB-05 | flights | PARTIAL | WEB-05 | Flight discovery milestone 1 accepted. Live fares and later milestones wait on DISC-01. |
| WEB-06 | inner | PARTIAL | WEB-06 | About, help, contact, customize and terms exist. `/privacy`, blog and legal-entity confirmation remain open. |
| WEB-07 | production | PARTIAL | WEB-07 | Metadata, canonical and image baseline. Full SEO pass is Phase 9.8. |
| GEO-01 | destinations | PARTIAL | GEO-01 | Country, city and attraction hierarchy. Drafts stay unpublished until editor review. |
| M2-CAT | catalog | PARTIAL | M2-CAT | Local collection pages exist. Public category pages still wait on staff publish. |
| M3-UI | homepage | PARTIAL | M3-UI | Compact homepage search, stacking and featured-card checks are local. Secondary nav, loading heroes and queued live bugs remain. |
| HOME-SEARCH | homepage | VERIFIED | M3-UI, WEB-02 | Compact homepage search keeps Review trip on a 1280×720 first screen. Local Playwright and browser checks passed. Owner review is still open. |
| HOME-AIRPORT | homepage | VERIFIED | M3-UI, WEB-02 | Airport suggestions stay above homepage marquees. Local `elementFromPoint` and browser checks passed. |
| HOME-CARDS | homepage | VERIFIED | WEB-02 | Featured cards open a preview first. View destination opens the matching page. Checked all 18 deck and grid targets. |
| BUG-FLT-URL | flights | VERIFIED | BUG-FLT-URL | Destination changes persist through refresh using the existing airport prefill. The default route has a clean URL. |
| BUG-FLT-DONE | flights | NOT STARTED | BUG-FLT-DONE | Traveller dialog and review copy stay truthful, with no fake FastMyTrip handoff. |
| BUG-NAV | inner | VERIFIED | BUG-NAV | Desktop and mobile menus include the travel links, including Travel guide. Active links, Escape, focus return and outside dismissal checked. |
| BUG-LOAD | inner | VERIFIED | BUG-LOAD | A delayed directory transition leaves the heading visible with a slim progress indicator. |

## 4. Admin, enquiry and security

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| AUTH-01 | admin | IMPLEMENTED | AUTH-01 | Staff identity, MFA, sessions and RBAC. Local only. |
| CMS-01 | admin | PARTIAL | CMS-01 | Package, country, city and attraction review. Destination create remains. |
| CMS-01-DEST | destinations | PARTIAL | CMS-01-DEST | Destination create, edit, review and publish. Review exists locally. 192 countries, 85 cities and 3 attractions remain `review`. |
| CMS-02 | admin | NOT STARTED | CMS-02 | Blog and offer editor, expiry and signed image upload. |
| LEAD-01 | enquiry | PARTIAL | LEAD-01 | Flight, stay, bus and local holiday enquiry. Production collection stays off. |
| LEAD-02 | admin | PARTIAL | LEAD-02 | Masked staff queue. Assignment, export and deletion remain. |
| JOB-01 | enquiry | NOT STARTED | JOB-01 | Background email with an approved provider. Local outbox log only. |
| SEC-KEY-01 | security | PARTIAL | SEC-KEY-01 | Local AES-256-GCM envelope exists. KMS, rotation and restore remain. |
| AUDIT-01 | admin | IMPLEMENTED | AUDIT-01 | Local staff audit events. Not on `main`. |
| M1-REV | admin | IMPLEMENTED | M1-REV | Owner review of local Milestone 1 on 3200. |
| CACHE-01 | security | PARTIAL | CACHE-01 | Public catalogue reads use a short production cache. Publish invalidation is unfinished. |
| RATE-01 | security | PARTIAL | RATE-01 | Enquiry and catalogue limits exist. Edge and replica-wide policy remain unfinished. |
| OBS-01 | security | NOT STARTED | OBS-01 | Structured logs, dashboards and alerts without PII. |
| INF-SCALE | production | NOT STARTED | INF-SCALE | Capacity, pool budget and load-balancer health. |
| SEC-01 | security | NOT STARTED | SEC-01 | Threat model and OWASP checks. |
| QA-01 | security | PARTIAL | QA-01 | Local Playwright exists. Staging E2E and legacy redirects remain. |
| QA-02 | security | PARTIAL | QA-02 | Axe and responsive checks exist locally. Physical Android testing remains. |
| QA-03 | security | NOT STARTED | QA-03 | Load test on approved staging. |
| OPS-01 | production | PARTIAL | OPS-01 | Daily same-disk dumps exist. Encrypted off-site restore drill remains. |
| DATA-PRIV | production | NOT STARTED | DATA-PRIV | Approved retention, privacy notices and deletion. |

## 5. FastMyTrip handoff and later growth

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| PARTNER-01 | integrations | BLOCKED | PARTNER-01 | Approved Mode A/B/C/D adapter. |
| BOOK-01 | integrations | NOT STARTED | BOOK-01 | Local booking-intent lifecycle. |
| BOOK-02 | integrations | NOT STARTED | BOOK-02 | Review UI and Continue to FastMyTrip CTA. |
| BOOK-03 | integrations | NOT STARTED | BOOK-03 | Server redirect issuance from an approved HTTPS destination. |
| BOOK-04 | integrations | BLOCKED | BOOK-04 | Price or availability revalidation where the contract supports it. |
| BOOK-05 | integrations | NOT STARTED | BOOK-05 | Partner timeout, retry and honest fallback. |
| BOOK-06 | integrations | BLOCKED | BOOK-06 | Authenticated parent status webhook. |
| M5-FMT | integrations | BLOCKED | M5-FMT | FastMyTrip handoff waits on DISC-01. Public discovery recorded. Inactive sample CTA only. No live booking. |
| AUTH-02 | deferred | DEFERRED | AUTH-02 | Optional customer OIDC, profile and wishlist. |
| CHAT-01 | deferred | DEFERRED | CHAT-01 | Grounded chatbot with human escalation. |
| PARTNER-02 | deferred | DEFERRED | PARTNER-02 | Real-time search only with a documented API. |
| UX-06 | deferred | DEFERRED | UX-06 | Field performance and conversion baselines. |
| GROW-01 | deferred | DEFERRED | GROW-01 | Later verticals, localization, corporate tools and CRM. |
| M4-ACCT | deferred | DEFERRED | M4-ACCT | Customer signup and chatbot wait on a PRD change. |

## 6. Migration, release and production gates

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| SEO-01 | production | PARTIAL | SEO-01 | Sitemap exists. Preview stays noindex. Legacy redirect map is unfinished. |
| MIG-01 | production | PARTIAL | MIG-01 | 17 research drafts imported unpublished. Editor review remains. Legacy backup and sample parity remain. |
| REL-01 | production | NOT STARTED | REL-01 | Staging UAT, CI, partner approval and owner sign-off. |
| REL-02 | production | BLOCKED | REL-02 | Further production deploy, DNS or indexing needs owner authorization. |
| REL-03 | production | PARTIAL | REL-03 | Live preview routes and TLS checked. Handoff, enquiry, mail and analytics remain. |
| HANDOFF-01 | production | NOT STARTED | HANDOFF-01 | Owner runbooks, admin training and access handover. |
| PROD-NOINDEX | production | VERIFIED | INF-04, SEO-01 | Live preview sends noindex. |
| PROD-ENQ-OFF | production | VERIFIED | LEAD-01, DISC-05 | Production enquiries stay disabled. |
| PROD-FMT-MOCK | integrations | PARTIAL | PARTNER-POC | FastMyTrip stays mock or disabled. Live partner mode is unverified. |
| PROD-PRIVACY | production | BLOCKED | WEB-06, DISC-05 | `/privacy` remains unpublished. |
| CLIENT-P1-8 | catalog | IMPLEMENTED | CLIENT-P1-8 | Client Phases 1–8 exist locally on 3200. Not on `main`. |
| CLIENT-P8-5 | catalog | IMPLEMENTED | CLIENT-P1-8 | Phase 8.5 verification and Explore by Experience correction. |
| CLIENT-P9-1 | inner | IMPLEMENTED | CLIENT-P9-1 | Phase 9.1 public-page audit and redesign. Homepage identity unchanged. |
| DOCK-REDESIGN | dock | IMPLEMENTED | DOCK-REDESIGN | Six desktop actions. Phones show five shortcuts with Call inside Support. Local checks passed. Owner review remains. |

## 7. Client Phases 1–8 line items

Source: [PHASE_1_TO_8_VERIFICATION.md](PHASE_1_TO_8_VERIFICATION.md). PASS is recorded as VERIFIED for the local 3200 pass.

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| CP1-01 | catalog | VERIFIED | CLIENT-P1-8 | Package gallery dots. |
| CP1-02 | catalog | IMPLEMENTED | CLIENT-P1-8 | Pointer swipe on the package gallery. |
| CP1-03 | catalog | VERIFIED | CLIENT-P1-8 | Wishlist persistence across reload. |
| CP1-04 | catalog | VERIFIED | CLIENT-P1-8 | Package share live region. |
| CP1-05 | catalog | VERIFIED | CLIENT-P1-8 | Duration and nights on cards. |
| CP1-06 | catalog | VERIFIED | CLIENT-P1-8 | Route on cards and preview. |
| CP1-07 | catalog | PARTIAL | CLIENT-P1-8 | Inclusion icons only when inclusion strings exist. Current samples have none. |
| CP1-08 | catalog | VERIFIED | CLIENT-P1-8 | Request a quote CTA with no live price. |
| CP1-09 | catalog | VERIFIED | CLIENT-P1-8 | Quick View dialog. |
| CP1-10 | catalog | VERIFIED | CLIENT-P1-8 | Itinerary days in Quick View and detail. |
| CP1-11 | enquiry | VERIFIED | CLIENT-P1-8 | Enquire route without PII in the URL. |
| CP1-12 | catalog | PARTIAL | CLIENT-P1-8 | Route skeletons. |
| CP1-13 | catalog | VERIFIED | CLIENT-P1-8 | Equal card heights and no overflow. |
| CP1-14 | catalog | BLOCKED | CLIENT-P1-8 | Ratings, discounts and verified prices. |
| CP1-15 | homepage | PARTIAL | CLIENT-P1-8 | Homepage finder still uses the older holiday grid. |
| CP2-01 | catalog | VERIFIED | CLIENT-P1-8 | Israel is the first collection band. |
| CP2-02 | catalog | VERIFIED | CLIENT-P1-8 | Five homepage collection bands. |
| CP2-03 | catalog | VERIFIED | CLIENT-P1-8 | Carousel arrows. |
| CP2-04 | catalog | IMPLEMENTED | CLIENT-P1-8 | Collection drag. |
| CP2-05 | catalog | VERIFIED | CLIENT-P1-8 | View all opens the matching listing. |
| CP2-06 | catalog | VERIFIED | CLIENT-P1-8 | Listing URL filters. |
| CP2-07 | catalog | VERIFIED | CLIENT-P1-8 | Empty collection states. |
| CP2-08 | catalog | VERIFIED | CLIENT-P1-8 | Published counts only when packages exist. |
| CP2-09 | catalog | BLOCKED | CLIENT-P1-8 | Published Israel packages. |
| CP2-10 | catalog | BLOCKED | CLIENT-P1-8 | Published pilgrimage packages. |
| CP3-01 | catalog | VERIFIED | CLIENT-P1-8 | Quick View gallery, itinerary and form. |
| CP3-02 | dock | VERIFIED | CLIENT-P1-8 | Dock hidden while Quick View is open. |
| CP3-03 | catalog | VERIFIED | CLIENT-P1-8 | Holiday detail page. |
| CP3-04 | enquiry | VERIFIED | CLIENT-P1-8 | Two-step form persistence. |
| CP3-05 | enquiry | VERIFIED | CLIENT-P1-8 | Date and checkbox styling. |
| CP3-06 | enquiry | VERIFIED | CLIENT-P1-8 | Local enquiry reference without PII in the URL. |
| CP3-07 | admin | VERIFIED | CLIENT-P1-8 | Staff retrieval with masked contacts. |
| CP3-08 | catalog | PARTIAL | CLIENT-P1-8 | More than one package previewed by hand. |
| CP3-09 | enquiry | BLOCKED | CLIENT-P1-8 | Production enquiries. |
| CP3-10 | enquiry | NOT APPLICABLE | JOB-01 | Customer email. No mail provider is configured. |
| CP4-01 | dock | VERIFIED | DOCK-REDESIGN | Dock global on public pages and hidden for staff. |
| CP4-02 | dock | VERIFIED | DOCK-REDESIGN | Desktop rotates every five seconds and resumes 2.2 seconds after pointer exit. |
| CP4-03 | dock | VERIFIED | DOCK-REDESIGN | One expanded desktop label and persistent short mobile labels. |
| CP4-04 | dock | VERIFIED | DOCK-REDESIGN | Per-action icon feedback replaces proximity scaling per owner reference. All 30 desktop transitions retained the correct pointer target. |
| CP4-05 | dock | VERIFIED | DOCK-REDESIGN | Search, Ctrl/Cmd+K and Escape. |
| CP4-06 | dock | VERIFIED | DOCK-REDESIGN | Experience hits and interest hrefs. |
| CP4-07 | dock | PARTIAL | DOCK-REDESIGN | Empty and loading search states. |
| CP4-08 | dock | VERIFIED | DOCK-REDESIGN | Plan a trip and support stay honest. |
| CP4-09 | dock | VERIFIED | DOCK-REDESIGN | Hide for open dialogs. |
| CP4-10 | dock | VERIFIED | DOCK-REDESIGN | Mobile Enquire clearance. |
| CP4-11 | dock | VERIFIED | DOCK-REDESIGN | Detail quote clearance. |
| CP4-12 | dock | VERIFIED | DOCK-REDESIGN | Homepage marquee and search clearance. |
| CP4-13 | dock | BLOCKED | DOCK-REDESIGN | Verified phone and WhatsApp. |
| CP5-01 | catalog | VERIFIED | CLIENT-P1-8 | Homepage experience carousel. |
| CP5-02 | catalog | VERIFIED | CLIENT-P1-8 | `/experiences` index. |
| CP5-03 | catalog | VERIFIED | CLIENT-P1-8 | Experience category pages. |
| CP5-04 | catalog | VERIFIED | CLIENT-P1-8 | Catalogue matching. |
| CP5-05 | catalog | VERIFIED | CLIENT-P1-8 | Honest empty experience state. |
| CP5-06 | enquiry | VERIFIED | CLIENT-P1-8 | Prefill customize from an experience. |
| CP5-07 | dock | VERIFIED | CLIENT-P1-8 | Footer and search links to experiences. |
| CP5-08 | catalog | VERIFIED | CLIENT-P1-8 | Unknown experience slug is not found. |
| CP5-09 | production | VERIFIED | CLIENT-P1-8 | Experience routes in the sitemap. |
| CP5-10 | catalog | VERIFIED | CLIENT-P1-8 | No fabricated packages or counts. |
| CP5-11 | catalog | BLOCKED | CLIENT-P1-8 | Published matches for empty experience categories. |
| CP6-01 | dock | VERIFIED | CLIENT-P1-8 | Logo and navy footer. |
| CP6-02 | dock | VERIFIED | CLIENT-P1-8 | Published catalogue and experience links. |
| CP6-03 | enquiry | VERIFIED | CLIENT-P1-8 | Newsletter validation, save and duplicate handling. |
| CP6-04 | dock | VERIFIED | CLIENT-P1-8 | Mobile footer accordion. |
| CP6-05 | dock | VERIFIED | CLIENT-P1-8 | Presence countries. |
| CP6-06 | dock | VERIFIED | CLIENT-P1-8 | Legal links. |
| CP6-07 | dock | VERIFIED | CLIENT-P1-8 | Dock clearance above legal links. |
| CP6-08 | dock | VERIFIED | CLIENT-P1-8 | Staff routes omit the footer. |
| CP6-09 | dock | VERIFIED | CLIENT-P1-8 | Visible Pause removed from the footer. |
| CP6-10 | dock | BLOCKED | CLIENT-P1-8 | Socials, phones, WhatsApp and privacy. |
| CP7-01 | dock | VERIFIED | CLIENT-P1-8 | Five owner-confirmed membership names in plain text. |
| CP7-02 | dock | VERIFIED | CLIENT-P1-8 | Only owner-confirmed memberships are shown. |
| CP7-03 | dock | VERIFIED | CLIENT-P1-8 | Recognition row motion. |
| CP7-04 | dock | PARTIAL | CLIENT-P1-8 | Chrome hover, focus, resume and reduced motion passed. Hidden tab verification pending. |
| CP7-05 | dock | VERIFIED | CLIENT-P1-8 | Recognition dock clearance. |
| CP7-06 | production | VERIFIED | CLIENT-P1-8 | Owner-approved labelled examples remain visible in local production mode. Replace before launch. |
| CP7-07 | dock | BLOCKED | CLIENT-P1-8 | Verified affiliation logos. |
| CP8-01 | dock | VERIFIED | CLIENT-P1-8 | Five confirmed options use local colour artwork including the UPI logo. Wallets removed. |
| CP8-02 | dock | VERIFIED | CLIENT-P1-8 | No Visa, PayPal or RuPay claim. |
| CP8-03 | dock | VERIFIED | CLIENT-P1-8 | Payment row moves opposite the recognition row. |
| CP8-04 | dock | VERIFIED | CLIENT-P1-8 | Chrome hover, focus, resume and reduced motion passed. |
| CP8-05 | dock | VERIFIED | CLIENT-P1-8 | Payment heading. |
| CP8-06 | production | VERIFIED | CLIENT-P1-8 | Local production mode shows categories without fixture brands. |
| CP8-07 | integrations | BLOCKED | CLIENT-P1-8 | Exact FastMyTrip brands and market coverage remain unverified. Americco does not take payments. |

Phase 4 originally recorded Call and WhatsApp as hidden. Both now open panels with alternate contact paths. CP4-13 remains BLOCKED until verified numbers exist.

## 8. Phase 8.5 corrections

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| CP85-01 | catalog | VERIFIED | CLIENT-P1-8 | Explore by Experience was missing and is now local. |
| CP85-02 | catalog | VERIFIED | CLIENT-P1-8 | Cards show nights. |
| CP85-03 | catalog | PARTIAL | CLIENT-P1-8 | Inclusion icons only when inclusion strings exist. |
| CP85-04 | catalog | VERIFIED | CLIENT-P1-8 | Interest chips use `/destinations?interest=`. |
| CP85-05 | dock | VERIFIED | CLIENT-P1-8 | Quick View hides the dock. |
| CP85-06 | dock | VERIFIED | CLIENT-P1-8 | Listing Enquire and detail quote stay clear of the dock at 390 px. |
| CP85-07 | catalog | VERIFIED | CLIENT-P1-8 | Footer experience links open experience pages. |
| CP85-08 | production | VERIFIED | CLIENT-P1-8 | Local preview uses owner-confirmed membership names in plain text and general payment categories with original icons. |
| CP85-09 | catalog | VERIFIED | CLIENT-P1-8 | Package gallery keeps focus after a photograph change. |
| CP85-10 | dock | VERIFIED | CLIENT-P1-8 | The four homepage and footer marquees omit playback buttons and retain automatic hover and focus pauses. |
| CP85-11 | security | IMPLEMENTED | QA-02 | Physical devices remain unverified. |

## 9. Phase 9.1 audit items

Source: [PHASE_9_1_UI_AUDIT.md](PHASE_9_1_UI_AUDIT.md).

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| CP91-01 | inner | VERIFIED | CLIENT-P9-1 | Public template inventory completed. |
| CP91-02 | inner | VERIFIED | CLIENT-P9-1 | Missing customer pages recorded, not fabricated. |
| CP91-03 | deferred | BLOCKED | M4-ACCT | Customer login, signup, reset, profile and enquiry history. |
| CP91-04 | deferred | BLOCKED | AUTH-02 | `/wishlist`. Session Saved remains on the homepage. |
| CP91-05 | production | BLOCKED | WEB-06, DISC-05 | `/privacy`. |
| CP91-06 | dock | BLOCKED | DOCK-REDESIGN | Standalone `/search`. Dock search is the current surface. |
| CP91-07 | inner | VERIFIED | CLIENT-P9-1 | Approved tokens, type and logo on inner pages. |
| CP91-08 | inner | VERIFIED | CLIENT-P9-1 | Shared recovery and empty states. |
| CP91-09 | enquiry | VERIFIED | CLIENT-P9-1 | Contact and customize enquiry craft. |
| CP91-10 | destinations | VERIFIED | CLIENT-P9-1 | Breadcrumbs, heroes and missing-photo honesty. |
| CP91-11 | inner | VERIFIED | CLIENT-P9-1 | Legal measure on terms. |
| CP91-12 | inner | VERIFIED | CLIENT-P9-1 | No second design system. |
| CP91-13 | dock | VERIFIED | CLIENT-P9-1 | Contact date fields and office actions cleared the dock at 390 px. |
| CP91-14 | destinations | VERIFIED | CLIENT-P9-1 | Offices country selection. |
| CP91-15 | destinations | VERIFIED | CLIENT-P9-1 | Offices keep Natural Earth geometry. |
| CP91-16 | destinations | VERIFIED | CLIENT-P9-1 | Offices distinguish unpublished addresses. |
| CP91-17 | enquiry | VERIFIED | CLIENT-P9-1 | Contact split enquiry. |
| CP91-18 | enquiry | VERIFIED | CLIENT-P9-1 | Customize split enquiry. |
| CP91-19 | destinations | VERIFIED | CLIENT-P9-1 | Destination cinematic templates. |
| CP91-20 | destinations | VERIFIED | CLIENT-P9-1 | Hide empty destination facts. |
| CP91-21 | destinations | VERIFIED | CLIENT-P9-1 | Directory filters and card rhythm. |
| CP91-22 | catalog | VERIFIED | CLIENT-P9-1 | Collection identity. |
| CP91-23 | catalog | VERIFIED | CLIENT-P9-1 | Empty collection recovery. |
| CP91-24 | catalog | VERIFIED | CLIENT-P9-1 | Experience pages. |
| CP91-25 | catalog | VERIFIED | CLIENT-P9-1 | Package detail quote. |
| CP91-26 | destinations | VERIFIED | CLIENT-P9-1 | City lists use consistent text cards when coverage is incomplete. Reviewed photos remain in the gallery. |
| CP91-27 | enquiry | VERIFIED | CLIENT-P9-1 | Customize has one destination field after country selection. |
| CP91-28 | catalog | BLOCKED | CLIENT-P9-1 | Published Israel and pilgrimage packages. |
| CP91-29 | destinations | BLOCKED | CLIENT-P9-5 | Missing destination photographs and verified guides. |
| CP91-30 | inner | VERIFIED | CLIENT-P9-1 | About without invented history. |
| CP91-31 | inner | VERIFIED | CLIENT-P9-1 | Help grouping. |
| CP91-32 | inner | VERIFIED | CLIENT-P9-1 | Help invitation links to working enquiry options without internal workflow text. |
| CP91-33 | inner | VERIFIED | CLIENT-P9-1 | Terms page. |
| CP91-34 | flights | VERIFIED | CLIENT-P9-1 | Flights sample-fare honesty and layout. |
| CP91-35 | inner | VERIFIED | CLIENT-P9-1 | 404 recovery. |
| CP91-36 | admin | VERIFIED | CLIENT-P9-1 | Staff login craft. |
| CP91-37 | homepage | VERIFIED | CLIENT-P9-1 | Homepage consistency after 9.1. |
| CP91-38 | inner | VERIFIED | CLIENT-P9-1 | Unsubscribe and foundation pages. |
| CP91-39 | inner | IMPLEMENTED | CLIENT-P9-1 | Error page runtime. |
| CP91-40 | inner | VERIFIED | CLIENT-P9-1 | Overflow 320–1920. |
| CP91-41 | inner | VERIFIED | CLIENT-P9-1 | Before and after screenshots. |
| CP91-42 | inner | VERIFIED | CLIENT-P9-1 | Long names and filters. |
| CP91-43 | dock | PARTIAL | CLIENT-P9-1 | Known contact collisions fixed. Exhaustive mid-page and device coverage pending. |
| CP91-44 | security | IMPLEMENTED | QA-02 | Physical devices, Firefox and WebKit for 9.1. |

## 10. Client Phases 9.2–9.10

These phases were defined in the 9.1 audit. CLIENT-P9-2 is IMPLEMENTED locally. Phases 9.3–9.10 have not started.

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| CLIENT-P9-2 | inner | IMPLEMENTED | CLIENT-P9-2 | Motion polish. Office country selection reveals the panel. Owner review open. |
| CLIENT-P9-3 | inner | NOT STARTED | CLIENT-P9-3 | Scroll performance. |
| CLIENT-P9-4 | inner | NOT STARTED | CLIENT-P9-4 | Skeleton system. |
| CLIENT-P9-5 | destinations | NOT STARTED | CLIENT-P9-5 | Destination photographs, verified guides, office addresses and company history. |
| CLIENT-P9-6 | security | NOT STARTED | CLIENT-P9-6 | Full functional QA. |
| CLIENT-P9-7 | security | NOT STARTED | CLIENT-P9-7 | Performance. |
| CLIENT-P9-8 | production | NOT STARTED | CLIENT-P9-8 | SEO. |
| CLIENT-P9-9 | security | NOT STARTED | CLIENT-P9-9 | Security audit. |
| CLIENT-P9-10 | production | NOT STARTED | CLIENT-P9-10 | Production cleanup. |

## 11. Later owner requests kept open

| ID | Module | Status | TASKS | Requirement |
| --- | --- | --- | --- | --- |
| REQ-DOCK-SCROLL | dock | VERIFIED | DOCK-REDESIGN | Dock hides while scrolling and returns after idle. Local dock Playwright passed. |
| REQ-DOCK-HOVER | dock | VERIFIED | DOCK-REDESIGN | Hover magnification attaches after mount and releases on leave. |
| REQ-FOOTER-GAP | dock | VERIFIED | CLIENT-P1-8 | Navy footer meets the viewport bottom. Local footer checks passed. |
| REQ-FLAGS | destinations | VERIFIED | GEO-01 | FastMyTrip branch countries show local SVG flags. |
| REQ-HOME-DOCK | homepage | VERIFIED | WEB-02, DOCK-REDESIGN | Homepage dock stays hidden over search and marquees, then appears after Featured destinations. |

## 12. Future client items recorded only

These items are outside the 255-row inventory. They were recorded during Phase 9.2 and were not implemented.

| Item | Status | Notes |
| --- | --- | --- |
| Visa services | NOT STARTED | Later assignment. |
| Attestation | NOT STARTED | Later assignment. |
| Group and fixed departures | NOT STARTED | Later assignment. |
| Offers and carousel | NOT STARTED | Later assignment. |
| Slot booking | NOT STARTED | Later assignment. |
| FastMyTrip live integration | BLOCKED | Live handoff stays blocked. |

## Missing client information

The publication blockers remain in [reports/client-requirements.md](reports/client-requirements.md). They are not repeated here as a second list.
