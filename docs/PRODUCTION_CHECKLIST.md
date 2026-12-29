# Production checklist

## 29 December 2026 · Footer payment logos

VERIFIED on release 1021d87. Five payment images load, wallet is absent, reduced motion works and the public routes passed deployment checks. [Evidence](handoffs/cursor.md#footer-payment-logos).

## 29 December 2026 · Public catalogue and sales enquiries

Release 741ab82 passed deployment checks after backup. Confirm sales authenticator enrolment on first use. Monitor the retention service and the staff inbox. No public newsletter, automated notifications, reservation or payment processing. [Evidence](handoffs/cursor.md#public-catalogue-and-sales-enquiries).

## 29 December 2026 · Phase 9.2 motion polish

Local motion polish does not change production readiness. Physical-device QA and owner review remain open. [Report](PHASE_9_2_MOTION.md).

## 29 December 2026 · Americco pilgrimage brochures

Confirm brochure terms, internal business contacts printed in PDFs, cover photo rights, operation and pricing before public release. No public upload or deployment performed. [Evidence](handoffs/cursor.md#americco-pilgrimage-brochures).

## 29 December 2026 · Catalogue screenshot follow-up

Local checks passed for the catalogue changes. Retain the existing photo and editorial review gates before publication. Physical phone and Safari checks remain open. [Verification and screenshots](handoffs/cursor.md#catalogue-screenshot-follow-up).

## 29 December 2026 · Responsive UI review

Local responsive checks passed. Before release verify phone keyboards, mobile Safari, image coverage and deployment-specific integration settings. This pass did not enable live services. [Report and local evidence](UI_REFERENCE_REVIEW.md).

28 December 2026. Recheck the four planner forms on physical touch devices and confirm service capabilities before enabling live search. [Planner evidence](handoffs/cursor.md#four-service-planner).

28 December 2026. Local design approval recorded. Confirm commercial terms, editorial evidence, rights and channel availability separately. Verify quota exhaustion and physical devices before launch. [Interior review](handoffs/cursor.md#interior-review-and-local-approval).

28 December 2026. Keep indicative comparisons separate from sale prices. Verify rates, traveller basis, travel dates, taxes and inclusions before commercial use. [INR evidence](handoffs/cursor.md#per-person-inr-comparisons).

27 December 2026. Keep AMERICCO_LOCAL_CATALOGUE unset outside local review and exclude the snapshot from releases. Check that the web catalogue and sitemap use approved API content. The Jerusalem preview and historical comparisons have no publication approval. [Local storefront evidence](handoffs/cursor.md#local-storefront-catalogue).

27 December 2026. All draft galleries have linked source and licence credits. Check releases, non-copyright restrictions and commercial terms before publication. Leave affiliation artwork, direct phone links and live supplier access off. Never publish the private review HTML. [Catalogue report](PACKAGE_CATALOGUE_REPORT.md) and [handoff](handoffs/cursor.md#market-research-and-photo-credits).

**26 December 2026 · Catalogue pilot and FastMyTrip discovery.** Live handoff stays off. See [session evidence](handoffs/cursor.md#active-work).

**Last updated:** 27 December 2026<br>
**Production-ready:** no

This checklist reuses the TASKS release gates and [DEPLOY.md](DEPLOY.md). The live site is a noindex preview on `bc45e66`. Local `main` `9120313` plus uncommitted catalogue and FastMyTrip work is not a production candidate until the owner reviews it.

## Current live gates

| Check | Status | Evidence |
| --- | --- | --- |
| Live preview reachable over TLS | VERIFIED | `https://americcoholidays.com` serves `bc45e66` |
| `noindex, nofollow` | VERIFIED | Preview stays unindexed |
| Production enquiries off | VERIFIED | `ENQUIRIES` remains disabled on the live site |
| FastMyTrip mock or disabled | PARTIAL | Live preview is labelled sample. Public discovery recorded. No partner contract. Live handoff off |
| `/foundation` 404 in production | VERIFIED | Production mode hides the diagnostic page |
| Same-disk daily dumps | PARTIAL | Dumps exist. Off-site copy is missing |
| Restore drill including keys | NOT STARTED | Local restore was tested during the 23 Dec setup. Off-site encrypted restore is open |
| Monitoring and alerts | NOT STARTED | No uptime monitor or alert owner |
| Privacy notice and `/privacy` | BLOCKED | DISC-05 remains open |
| Further deploy, DNS or indexing | BLOCKED | Needs owner authorization |

## Release quality checklist

Copied from TASKS. None of these is complete.

- [ ] Approved brand, service capabilities, prices, content rights and legal/support copy.
- [ ] Verified authorized handoff mode for every enabled bookable service.
- [ ] Guest journey and enquiry tested; staff MFA/RBAC, IDOR, rate limits, crypto verified.
- [ ] Mobile, accessibility, performance and security review passed.
- [ ] Data policy, retention/deletion, no PII in URLs/logs/analytics, privacy headers verified.
- [ ] Cache invalidation, partner outage, retries and queue failure behavior verified.
- [ ] CI, staging UAT, encrypted restore/rollback and monitoring alerts tested.
- [ ] Legacy URL map, content backup, DNS/mail plan, certs and approved cutover ready.
- [ ] Owner release approval; no critical/high security release blockers.
- [ ] Runbooks and handover assigned.

## Local work not on production

The four marquee rows have no visible playback buttons in the review build. Recheck reduced motion, touch previews and the Featured destinations card on physical devices.

27 December dock review passed in local Chrome at desktop and emulated mobile widths. Confirm safe-area spacing and scroll recovery on physical phones before rollout. Call is under Support below 992 px. [Dock verification](handoffs/cursor.md#dock-follow-up).

The 26 December storefront changes passed local Chrome and build checks. Before launch, replace the labelled mock associations with authorized marks, validate payment options by channel, confirm telephone and WhatsApp destinations and test on physical mobile devices. Review CMS-01-429 under load. Live FastMyTrip remains off.

Milestone 1, client Phases 1–8, Phase 8.5, Phase 9.1, dock redesign, compact homepage search, the unpublished catalogue pilot and FastMyTrip discovery exist only on local `main`. They are not deployed.

## Deploy references

- Runbook: [DEPLOY.md](DEPLOY.md)
- Decision: MEMORY D-15
- Command after an approved GitHub `main` update: `scripts/production_deploy.sh`

Do not mark this checklist complete. Do not deploy from this file.
