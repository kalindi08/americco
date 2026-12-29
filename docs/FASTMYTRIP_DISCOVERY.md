# FastMyTrip public discovery

**Date:** 26 December 2026\
**Scope:** ordinary public navigation of [https://fastmytrip.com/](https://fastmytrip.com/). No search submit, login, booking, payment, hidden-endpoint probing or iframe inspection.\
**Americco status:** FastMyTrip handoff stays blocked. `FASTMYTRIP_MODE` remains `disabled` or local `development_mock`. Live Continue to FastMyTrip is off.

This note separates confirmed public facts from proposed Americco fields. Public pages are not a partner contract. DISC-01 remains BLOCKED until the owner supplies authorized documentation, a sandbox or an explicitly approved link fallback.

## Confirmed public facts

Checked on 26 December 2026 by opening the homepage and the public inner pages listed below.

### Ownership and contact shown on the public site

| Item | Observed public value |
| --- | --- |
| Footer legal line | © All reserved rights by Americco Holidays Pvt Ltd |
| Branches | India \| Usa \| Uk \| Singapore \| Kenya |
| Public email | `americcoholidays@gmail.com` |
| Public phone text | `919711307499` |
| WhatsApp | Public “Chat on WhatsApp” link is present. Americco dock WhatsApp stays inactive until a verified number is configured for this storefront. |

These footer values are FastMyTrip public copy. They are not automatically Americco storefront contacts.

### Homepage search surface

Visible tabs: Flights, Hotel, Activity, Bus, Self Drive, Tours.

Flights, as displayed without submitting Search:

- From / To placeholders: Departure City or Airport, Arrival City or Airport
- Depart and Return date fields in `DD-MM-YYYY`. On this check, Depart showed 28-12-2026 and Return showed 29-12-2026 and was disabled while the visible trip appeared to be one way
- Visible trip labels include One Way and Round Trip. Multi-city controls exist in the page markup as “Add More City” / “Back to simple route”
- Travellers: Adults >12 years, Children 2-12 years, Infants <2 years. Default shown: 1 Passenger
- Cabins: Any, Economy, Premium Economy, Business, Premium Business, First
- Fare types: Regular Fares, Student Fares, Armed Forces, Senior Citizen
- Search button is present. It was not clicked

Hotel tab, opened without submitting Search: City/Hotels or “Where are you traveling”, date range, rooms/guests, Search.

The homepage also shows destination marketing and INR fare teasers such as “INR 3500”. Those figures are FastMyTrip public marketing. They are not Americco fares, Americco selling prices or live inventory for this storefront.

Homepage marketing copy includes generic claims such as 700+ destinations and best-price guarantee. Those claims were not verified and are not reused on Americco.

Hotel marketing text on the homepage names Adivaha. That name also appears on the public refund page. It is recorded as observed public copy only.

### Public inner pages

| Path | What ordinary navigation showed |
| --- | --- |
| `/about-us.html` | Generic travel-agency copy. No integration documentation |
| `/contact-us.html` | Footer phone and email. No form fields were visible in the parent page snapshot |
| `/visa.html` | Parent page shell. Content is loaded in an iframe from host `triptool.it` path `/visa-page/` |
| `/web-check-in.html` | Parent page shell. Iframe host `triptool.it` path `/web-check-in/` |
| `/my-booking.html` | Parent page shell. Iframe host `triptool.it` path `/my-booking/` |
| `/my-account.html` | Parent page shell. Iframe host `triptool.it` path `/customer-management/`. No login was attempted |
| `/privacy-policy.html` | Public privacy text covering registration fields, cookies, sharing and grievance redressal |
| `/terms-and-conditions.html` | Public website terms covering content use, acceptable use, indemnity and liability |
| `/refund-&-cancellation-policy.html` | Public cancellation text. Airline and hotel charges apply. The page names Adivaha and lists AED service-fee amounts |

Iframe interiors were not opened, scanned or submitted. The public parent pages do not publish an Americco handoff schema, offer ID, session token, return URL or booking-status API.

No authorized API documentation, sandbox, signed callback or approved Mode A/B/C/D destination was found on these public pages.

## Proposed Americco fields

These fields are Americco design requirements from [FLIGHT-DISCOVERY](FLIGHT-DISCOVERY.md). They are not confirmed FastMyTrip parameters.

| Proposed field | Why Americco would need it | Public evidence |
| --- | --- | --- |
| Airports / city codes | Prefill a later documented handoff | Homepage From/To boxes exist. No documented query schema |
| Dates | Journey window | Depart/Return controls exist. Format observed as `DD-MM-YYYY` |
| Passenger counts | Party size | Adults, children, infants controls exist |
| Cabin | Travel class | Any through First, including Premium Business |
| Fare type | Regular / Student / Armed Forces / Senior Citizen | Visible on the flights form |
| Currency | Price display | Homepage teasers showed INR. No documented currency contract |
| Offer ID | Exact itinerary transfer | Not published |
| Search or checkout session | Short-lived handoff | Not published |
| Redirect destination | Approved HTTPS origin and path | Not published |
| Return URL | Browser return after partner flow | Not published. A return must never confirm a booking |
| Booking status | Parent reservation evidence | View Bookings exists as a public page. No Americco status API was published |

Passenger names, passport data, payment details and other PII must never enter Americco URLs or query strings.

## Adapter foundation after this pass

- `apps/api/app/integrations/fastmytrip.py` keeps capability flags `handoff`, `revalidation` and `status_verification` false.
- Disabled and development-mock adapters both refuse handoff, revalidation and status verification. Attempts return `available: false` and `destination: null`.
- Handoff request objects accept only opaque local offer/search references and reject extra passenger fields.
- A query-string guard rejects passenger, contact and payment keys.
- No FastMyTrip URL, credential or invented endpoint is stored in code.
- `/flights` sample results show an inactive **Continue to FastMyTrip** control and state that handoff is unavailable. The control does not navigate.
- `GET /api/v1/status` still reports `handoff: false`.

## Still blocked

- DISC-01 authorized contract, sandbox, service matrix and responsible teams
- PARTNER-01 live Mode A/B/C/D implementation
- BOOK-02 live review and handoff
- BOOK-04 revalidation
- BOOK-06 verified parent status
- Any production fallback link without explicit owner approval

Do not enable live search, booking, payment or a Continue to FastMyTrip redirect from this discovery note.
