# Foundation review

## Trust boundaries and evidence

| Boundary                | In this checkpoint                                                                                           | Gate before expansion                                                                                            |
| ----------------------- | ------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| Browser to Next.js      | SSR, noindex, nonce CSP, local fonts, reduced motion and in-memory planning without personal details | Confirm media rights, test screen readers and modest devices, verify production TLS and ingress |
| Next.js to FastAPI      | Server-only fixed local origin, no redirect following, timeout, runtime validation and generated types       | Define routing, edge limits and trusted proxy configuration before serving customers                             |
| API to data services    | Private Compose network, separate PostgreSQL roles, bounded pool, authenticated Redis, migration check       | Private TLS, managed secrets, encrypted volumes, least privilege per module, backup and recovery drill           |
| FastMyTrip              | Disabled capability flags and explicit development mock only                                                 | DISC-01 requires owner-approved documentation, service matrix, responsibility split and sandbox or approved link |
| Staff and personal data | `main` and the live site still have no admin routes. The Cursor worktree has local staff sessions, package admin and enquiry storage. Production enquiries stay off. | AUTH-01 review, SEC-KEY-01 and privacy review before exposing protected resources or storing real customer data |

The [homepage](http://127.0.0.1:3100/) opens on Flights. Trip review, holiday filters and Saved use page memory only. The planner never sends selections to FastAPI or FastMyTrip. The [connection check](http://127.0.0.1:3100/foundation) is a development diagnostic on the same web server. Its server-side request uses the local API, published on loopback port 8000.

The status endpoint checks connectivity to FastAPI and exercises Redis. Only readiness also checks the migrated table with the runtime role. Liveness stays independent. The Redis rolling window allows 120 validated status reads per minute per TCP peer. Airport lookups and flight capabilities each have their own 120-per-minute window, and the flight preview has 30, all under the same `read:` key prefix. It uses server time, an expiring keyed digest, and atomic Lua. Unavailable rate storage returns 503. A full window returns 429 and Retry-After. Forwarded headers are untrusted. In Compose the Next.js server shares one bucket across visitors. Probes and validation failures are outside this limit. Public deployment needs separate edge, search, session, enquiry, handoff and staff policies.

The current API rejects request bodies except on `POST /api/v1/flights/preview`, which accepts one fixed-length JSON body of at most 2048 bytes read within 3 seconds (see [flight discovery](FLIGHT-DISCOVERY.md#3-americco-internal-api)). It uses server-generated correlation IDs and records route templates, status and timing. Avoid enabling raw access logs. Review all log sinks, error handlers, input bounds and body policies when adding any new endpoint. No remote data ingestion or arbitrary image URLs. Use parameterized database operations, escaped rendering and reviewed sanitization for future rich content. No cross-origin credential access is enabled.

## Required before customer or staff features

- Require staff identity with MFA, revocable Secure and HttpOnly sessions, appropriate SameSite and CSRF checks for mutations. Verify roles, ownership and account status on the server. Test denial across users and roles. Audit authorized reveals and exports. Customer Google OIDC stays deferred.
- Approve a field inventory, retention, legal basis, partner disclosures and deletion process first. Never collect payment cards, passports or checkout payloads. For necessary contact fields use vetted AES-256-GCM with unique nonces per key, authenticated context and versioned envelope metadata. Wrap data keys with a managed KMS under limited workload identities. Test tampering, rotation, key recovery and deletion before enabling storage.
- Before enabling a handoff, validate the intent, session owner, supported service, expiry and idempotency in a transaction. Revalidate pricing when supported and renew consent for changes. Accept only approved HTTPS origins, effective ports and exact paths. Exclude arbitrary destinations and personal data from URLs. Use no-store, opaque short-lived references and bounded safe retries. Fail to a clear retry or approved enquiry. A browser return cannot confirm a booking. Require authenticated, replay-protected partner evidence.
- Before release, isolate encrypted backups, protect key versions and restrict restore identities. Restore a snapshot and replay logs to an isolated environment, verify migrations and record integrity, decrypt authorized synthetic test fields, reapply pending deletions and record elapsed recovery time and data loss. Rehearse application rollback. Obtain owner acceptance of measured RPO/RTO. No backup service, restore evidence or production secrets exist in this foundation.

## Review decisions

Use the detailed IDs in TASKS.md where PRD section 20 groups infrastructure work differently. The local foundation covers INF-01 through INF-03. Staging (INF-04), the full DATA-01 schema and production screens remain separate. The seed worker has no queue or customer jobs. Choose a queue with JOB-01.

The owner approved the [homepage, palette and typography](DESIGN.md) on 22 December 2026. Logo and photography rights, new motion and third-party components require separate review.
