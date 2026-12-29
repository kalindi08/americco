# Flight discovery and FastMyTrip handoff

**Status:** Milestone 1 remains local. Public FastMyTrip discovery is recorded in [FASTMYTRIP_DISCOVERY](FASTMYTRIP_DISCOVERY.md). Live handoff stays off. **Date:** 26 December 2026.

Americco owns flight search, results, itinerary and fare review. FastMyTrip owns passenger details, payment, reservation, ticketing and confirmation. Americco never builds a second booking or payment engine. No FastMyTrip contract exists yet, so everything below that touches FastMyTrip is a requirement, not a description of an existing API.

## 1. Customer journey and milestone status

| Stage                                       | Where                                                          | Status                                                                                                                                |
| ------------------------------------------- | -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Search                                   | Americco `/flights`                                            | **M1 local preview.** One-way and round trip, airport autocomplete, swap, dates, adults, children, infants, four cabins, direct only. |
| 2. Results                                  | Americco `/flights/results/{search_id}`                        | M2. M1 shows one synthetic example or "no match" under the form.                                                                      |
| 3. Itinerary and fare review                | `/flights/itinerary/{offer_id}`, `/booking/review/{intent_id}` | M3.                                                                                                                                   |
| 4. Handoff transition                       | `/booking/handoff/{intent_id}`                                 | M3 against a local test-only landing page.                                                                                            |
| 5. Arrival on FastMyTrip with the selection | FastMyTrip                                                     | M4. Blocked on DISC-01.                                                                                                               |
| 6. Passengers, payment, confirmation        | FastMyTrip                                                     | Out of Americco scope.                                                                                                                |

Only one cross-domain navigation is planned, at stage 5. Multi-city stays in the homepage planner until an approved provider supports it. Nearby airports stay hidden because no provider supports them.

## 2. Provider capabilities

The API resolves one provider from configuration. `FASTMYTRIP_MODE=development_mock` with `APP_ENV=development` enables the development provider. Every other configuration, including the default, disables discovery: capabilities report `disabled`, and the airport and preview routes return `403 unsupported_capability`. There is no live mode.

| Flag                                                           | Development provider                      | Meaning                                   |
| -------------------------------------------------------------- | ----------------------------------------- | ----------------------------------------- |
| `journeys`                                                     | `one_way`, `round_trip`                   | Trip types the form may offer             |
| `cabins`                                                       | economy, premium economy, business, first | Cabin choices                             |
| `children`, `infants`, `max_travellers`                        | true, true, 9                             | Party limits; one adult per infant        |
| `direct_only`                                                  | true                                      | Direct-only filter                        |
| `earliest_date`, `latest_date`                                 | today (UTC) to +365 days                  | Date window                               |
| `nearby_airports`, `live_inventory`, `revalidation`, `handoff` | always false                              | Cannot be enabled by any current provider |

Future providers implement the same `FlightProvider` protocol in `apps/api/app/flights/provider.py`: a FastMyTrip API provider (Mode C or D), a documented deep-link provider (Mode B) and an authorized catalog provider (D-13). Each must report only capabilities stated in the partner documentation. The form renders only reported options.

The FastMyTrip capability adapter in `apps/api/app/integrations/fastmytrip.py` now also exposes fail-closed `begin_handoff`, `revalidate` and `verify_status` methods. Disabled and development-mock adapters both return unavailable. Sample results on `/flights` show an inactive **Continue to FastMyTrip** control. No live redirect exists. Public findings are in [FASTMYTRIP_DISCOVERY](FASTMYTRIP_DISCOVERY.md).

### Development fixtures

Eight reference airports (BLR, BOM, DEL, DPS, DXB, NAG, SGN, SIN) and fixed synthetic routes through Delhi plus Mumbai–Dubai. Nagpur–Ho Chi Minh City returns a one-stop example via Delhi unless direct only is selected. The amounts are arbitrary test totals in paise, labelled "Test total · not a fare". Segments have no carrier or flight number, and baggage, fare conditions and tax inclusion are `null` (unknown). No route, schedule, price or availability is real. Unmatched routes return `offer: null`, which the UI shows as "no sample flights match", never as "sold out".

## 3. Americco internal API

These are Americco routes. None of them is a FastMyTrip endpoint.

### Implemented in M1

| Method and path                              | Behaviour                                                                                                                                                                                  |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `GET /api/v1/flights/capabilities`           | Flags above. No query parameters accepted. 120 reads per minute per peer.                                                                                                                  |
| `GET /api/v1/airports/search?q&offset&limit` | Accent- and case-insensitive match on code, city or name. `q` ≤ 64 letters, `limit` ≤ 25, `offset` ≤ 1000. 120 per minute.                                                                 |
| `POST /api/v1/flights/preview`               | Validates a `FlightSearch` and returns `{source, offer}` with one normalized synthetic `FlightOffer` or `null`. Stateless: no session, cookie, database row or cache entry. 30 per minute. |

The preview body is the only request body the API accepts: exact path and method, one `Content-Length` of 1–2048 bytes, `application/json` (optionally `charset=utf-8`), no `Transfer-Encoding` or `Content-Encoding`, read within 3 seconds. Everything else still returns 413, 415 or 408. Errors use the existing `{code, message, request_id}` envelope with no echo of input. Responses carry `no-store`, `no-referrer` and a request ID.

`FlightSearch` validation: IATA codes from the reference set, different origin and destination, ISO calendar dates only (no timestamps), departure today or later, return required only for round trips and not before departure, both within the window, strict integers, 1–9 adults, infants ≤ adults, total ≤ 9, strict boolean `direct_only`, no unknown fields. The browser applies the same rules first, using the reported capabilities.

`FlightOffer` fields: opaque random `offer_id`, `source`, `price_status: synthetic`, outbound and optional inbound legs (segments with airports and IANA timezones, offset-aware departure and arrival, optional flight number and marketing or operating carrier, computed duration, stops and connection airports, self-transfer flag), cabin, optional fare class, baggage, conditions and tax/fee inclusion, `currency`, `price_basis: party_total`, integer `price_minor`, `quoted_at` and `expires_at` (five minutes, never after departure). Provider search and offer references stay inside the adapter and are not serialized.

Next.js calls these routes only from the server (`lib/api/client.ts`): fixed internal origin, fixed OpenAPI path, `no-store`, redirects refused, 3-second timeout. The browser talks only to `/flights` through a same-origin server action, which re-projects criteria field by field and validates every offer field before returning a display-only summary. Criteria never appear in URLs.

### Proposed for M2 and M3

| Method and path                                                           | Milestone                                                                       |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| `POST /api/v1/flights/search`, `GET /api/v1/flights/search/{search_id}`   | M2: Redis search session scoped to a guest session, progress, expiry            |
| `GET /api/v1/flights/search/{search_id}/offers`                           | M2: paginated, sorted (cheapest, fastest, transparent recommended) and filtered |
| `GET /api/v1/flights/offers/{offer_id}`                                   | M2                                                                              |
| `POST /api/v1/flights/offers/{offer_id}/revalidate`                       | M3 mock; real only where the partner supports it                                |
| `POST /api/v1/booking-intents`, `GET /api/v1/booking-intents/{intent_id}` | M3, owner or guest-session authorized, `Idempotency-Key`                        |
| `POST /api/v1/booking-intents/{intent_id}/handoff`                        | M3 against a local test landing page; M4 real                                   |

## 4. Data design (no migration in M1)

| Store      | Holds                                                                                                                                                            | Why                                              |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| PostgreSQL | `airports`, `airlines` (reference), `booking_intents`, `handoff_attempts`, `partner_mappings`, and the minimal offer snapshot an intent was created from         | Durable records with constraints and audit value |
| Redis      | Search sessions, cached normalized results keyed by a hash of validated criteria and provider configuration, progress markers, single-flight locks, rate windows | Short-lived and safe to lose                     |
| Nowhere    | Card data, passports, passenger names, raw partner checkout payloads, live seat counts as truth                                                                  | Out of scope (PRD 4, RULES 6)                    |

Proposed constraints: unique `(session_ref, idempotency_key)` on intents; one active handoff per intent; integer minor units with ISO currency; UTC `timestamptz`; offer snapshot hash to detect price changes. TTLs come from the partner's freshness contract. A stale price is never shown as current. The next migration number and any Redis ACL change (today only `read:*` rate windows are allowed) need coordination with the other agent before M2.

## 5. Booking-intent lifecycle (M3)

`CREATED → VALIDATED → HANDOFF_PENDING → HANDOFF_ISSUED`, with `PRICE_CHANGED` (renewed consent returns to `VALIDATED`), `EXPIRED` and `FAILED`. On **Continue to FastMyTrip** the API validates the offer, session ownership, expiry and handoff capability; revalidates where supported; returns changed terms for renewed consent; creates or reuses the intent idempotently; requests an approved session or builds a documented link; checks the destination against the exact HTTPS origin, port and path allowlist; records the attempt without sensitive data; and only then returns the destination. Partner reservation and payment status are separate fields, initially unknown, and only set from authenticated partner evidence. A redirect never confirms a booking.

The transition screen shows the itinerary summary and real status, offers manual continuation once an approved destination exists, and handles timeout and retry. No fake progress bar. FastMyTrip branding only if authorized.

## 6. FastMyTrip integration modes

| Mode | Requires from FastMyTrip                                           | What the customer gets                                |
| ---- | ------------------------------------------------------------------ | ----------------------------------------------------- |
| A    | Approved generic page                                              | Disclosed re-entry of the selection                   |
| B    | Documented URL schema                                              | Prefilled non-sensitive criteria; partner revalidates |
| C    | Authenticated session API returning a short-lived opaque reference | The selected itinerary, if offer mapping exists       |
| D    | Search and availability APIs plus C and status                     | Live results, revalidation, verified status           |

C or D gives the seamless experience. An exact itinerary is only claimed if FastMyTrip supports the offer mapping. If the exact selection cannot be transferred, the UI must say so rather than redirect to a different flight. Requirements to request: contact and sandbox, authentication and rotation, endpoints and schemas, offer and itinerary identifiers, currency, timezone and freshness rules, rate limits, session expiry and idempotency, exact redirect origins and paths, data-sharing and retention terms, status events with signing and replay protection, downtime fallback and support responsibilities (PRD 7.3).

## 7. Catalog synchronization

Disabled (MEMORY D-13). If authorized, a backend worker, never a customer request, fetches only approved hosts and paths at an agreed rate with bounded concurrency, retries, validation, provenance, timestamps and deduplication. Synchronized listings are indicative and never treated as live availability, exact prices or reservations.

## 8. Security boundaries

- Disabled by default; mock bound to development by configuration validation.
- No outbound network calls from the provider. No FastMyTrip URL, credential or schema in code.
- No personal data in M1 requests. No criteria or PII in URLs or logs. Logs record route template, status and duration.
- Strict schemas reject unknown fields, so redirect-like fields cannot be smuggled in. M3 will accept no client-supplied destination.
- Per-route Redis rate windows on HMAC'd TCP peer keys; Redis failure returns 503.
- Provider timeout of 2 seconds; malformed or stale provider data returns 503, never a partial offer.
- Existing CSP, nonce, noindex, no-store and loopback-only bindings unchanged.

## 9. Known limitations

- Rate limits key on the TCP peer. In Compose all visitors share the Next.js server's bucket. Edge and per-session limits arrive with sessions.
- The 8-airport set and fixtures exist only to test the journey. The UI loads the full set once rather than querying per keystroke.
- The 365-day window and dates use UTC; airport-local "today" needs a decision with the real provider.
- Screen reader and physical device testing of the autocomplete is pending.

## 10. Approval gates

| Gate       | Owner decision needed                                                                                                        |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| M2         | Migration number, Redis key and ACL scope for search sessions and caching, guest session approach                            |
| M3         | Intent schema and migration, local mock landing page scope                                                                   |
| M4         | DISC-01 contract, sandbox, approved destinations, offer mapping and staging verification                                     |
| Production | Any fallback link (Mode A) explicitly approved; disclosures; no real bookings or load tests on FastMyTrip without permission |

Public FastMyTrip navigation on 26 December 2026 did not produce an authorized contract. DISC-01 stays BLOCKED.
