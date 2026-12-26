# Production checklist

**Last updated:** 26 December 2026, 21:05 IST  
**Production-ready:** no

This checklist reuses the TASKS release gates and [DEPLOY.md](DEPLOY.md). The live site is a noindex preview on `main` `bc45e66`. Local 3200 is uncommitted and is not a production candidate until the owner reviews it.

## Current live gates

| Check | Status | Evidence |
| --- | --- | --- |
| Live preview reachable over TLS | VERIFIED | `https://americcoholidays.com` serves `bc45e66` |
| `noindex, nofollow` | VERIFIED | Preview stays unindexed |
| Production enquiries off | VERIFIED | `ENQUIRIES` remains disabled on the live site |
| FastMyTrip mock or disabled | PARTIAL | Live preview is labelled sample. No partner contract |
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

Milestone 1, client Phases 1–8, Phase 8.5, Phase 9.1, dock redesign and compact homepage search exist only on local 3200. They are not deployed.

## Deploy references

- Runbook: [DEPLOY.md](DEPLOY.md)
- Decision: MEMORY D-15
- Command after an approved GitHub `main` update: `scripts/production_deploy.sh`

Do not mark this checklist complete. Do not deploy from this file.
