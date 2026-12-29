# Pending integrations

## 29 December 2026 · Public catalogue and sales enquiries

Manual sales intake is enabled. Automated notifications, marketing subscriptions, live fares, booking and payment remain unavailable. FastMyTrip is disabled in production. Labelled sample flights run independently. [Evidence](handoffs/cursor.md#public-catalogue-and-sales-enquiries).

## 29 December 2026 · Phase 9.2 motion polish

No integration was enabled. FastMyTrip live handoff stays blocked. [Report](PHASE_9_2_MOTION.md).

## 29 December 2026 · Americco pilgrimage brochures

Brochure content uses the private catalogue on port 3100. Public release, live inventory, final prices and online reservations remain separate. [Evidence](handoffs/cursor.md#americco-pilgrimage-brochures).

## 29 December 2026 · Catalogue screenshot follow-up

No integration changes. The gallery mapping is local to the web application. Draft packages, preview enquiries and indicative pricing retain their existing restrictions. [Verification and screenshots](handoffs/cursor.md#catalogue-screenshot-follow-up).

## 29 December 2026 · Responsive UI review

WEB-05 and LEAD-01 retain the current API, four holiday types, supported calling codes, sample flight search and preview-only enquiry configuration. This pass grants no live partner, messaging, payment or booking activation. [Report and local evidence](UI_REFERENCE_REVIEW.md).

28 December 2026. The local planner uses the existing sample flight search and catalogue. No service was enabled for live availability or payment. [Planner evidence](handoffs/cursor.md#four-service-planner).

28 December 2026. Owner approval covers local display. Membership names, general payment categories and per-person comparisons are accepted for this scope. Official marks, supplier pricing, verified contact channels and production handoff remain open. [Interior review](handoffs/cursor.md#interior-review-and-local-approval).

28 December 2026. INR comparisons use a fixed ECB table dated 24 December 2026. No live currency feed or transactional fare integration was enabled. [INR evidence](handoffs/cursor.md#per-person-inr-comparisons).

27 December 2026. The local catalogue uses a generated file for indicative comparisons. Publication, commercial rates, final media clearance and live booking remain separate. No change to contact alternatives. [Local storefront evidence](handoffs/cursor.md#local-storefront-catalogue).

27 December 2026. Membership names are owner-confirmed. Official artwork permissions remain open. The owner chose to keep contact alternatives. Supplier rates and departure availability remain unconfirmed for all 200 drafts. DISC-01 remains blocked. [Catalogue report](PACKAGE_CATALOGUE_REPORT.md) and [handoff](handoffs/cursor.md#market-research-and-photo-credits).

**26 December 2026 · Catalogue pilot and FastMyTrip discovery.** Public FastMyTrip pages were reviewed. Live handoff stays blocked. See [session evidence](handoffs/cursor.md#active-work).

**Last updated:** 27 December 2026<br>

External or publication dependencies that the storefront cannot finish locally. FastMyTrip stays disabled outside local mock tests. No credentials are recorded here.

| ID | Integration | Status | Owner fact needed | Current behaviour |
| --- | --- | --- | --- | --- |
| INT-FMT | FastMyTrip booking handoff | BLOCKED | Authorized API or approved link, sandbox, service matrix and responsible teams | Public pages documented in [FASTMYTRIP_DISCOVERY](FASTMYTRIP_DISCOVERY.md). Adapter remains fail-closed. No live fares, booking, payment or partner calls |
| INT-MAIL | Transactional mail | NOT STARTED | Approved provider, from-address and SPF/DKIM/DMARC | Local outbox log only. No customer email |
| INT-KMS | Key management | PARTIAL | Managed KMS or equivalent, rotation and restore procedure | Local AES-256-GCM envelope with a local key |
| INT-ANALYTICS | Analytics and conversion events | NOT STARTED | Provider, consent and privacy review | No production analytics |
| INT-PHONE | Americco telephone | BLOCKED | Verified published number | Desktop Call and mobile Support → Call both show alternate contact options until verified |
| INT-WHATSAPP | WhatsApp Business | BLOCKED | Verified WhatsApp number and authorized mark | WhatsApp shows alternatives. Official artwork unused |
| INT-SOCIAL | Social profiles | BLOCKED | Verified Americco profiles | Footer socials stay hidden |
| INT-AFFIL | Affiliations and recognition logos | BLOCKED | Verified Americco memberships and authorized logo use | Five owner-confirmed names appear in text. Obtain permission before displaying association artwork |
| INT-PAYMARKS | FastMyTrip payment marks | BLOCKED | Verified parent payment methods | Five confirmed options including UPI are displayed. Confirm individual card networks and market coverage before adding further marks. |
| INT-OFFSITE | Off-site backups and monitoring | NOT STARTED | Provider choice and alert owners | Daily same-disk dumps only. No uptime monitor |
| INT-DNS-MAIL | DNS and mail preservation | PARTIAL | Owner approval before any further DNS change | Apex and `www` serve the preview. Mail records were preserved at cutover |

Missing business copy that blocks publication is listed once in [reports/client-requirements.md](reports/client-requirements.md).
