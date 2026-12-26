# Pending integrations

**Last updated:** 26 December 2026, 21:05 IST

External or publication dependencies that the storefront cannot finish locally. FastMyTrip stays disabled outside local mock tests. No credentials are recorded here.

| ID | Integration | Status | Owner fact needed | Current behaviour |
| --- | --- | --- | --- | --- |
| INT-FMT | FastMyTrip booking handoff | BLOCKED | Authorized API or approved link, sandbox, service matrix and responsible teams | Development mock only. No live fares, booking, payment or partner calls |
| INT-MAIL | Transactional mail | NOT STARTED | Approved provider, from-address and SPF/DKIM/DMARC | Local outbox log only. No customer email |
| INT-KMS | Key management | PARTIAL | Managed KMS or equivalent, rotation and restore procedure | Local AES-256-GCM envelope with a local key |
| INT-ANALYTICS | Analytics and conversion events | NOT STARTED | Provider, consent and privacy review | No production analytics |
| INT-PHONE | Americco telephone | BLOCKED | Verified published number | Dock Call stays inactive |
| INT-WHATSAPP | WhatsApp Business | BLOCKED | Verified WhatsApp number and authorized mark | Dock WhatsApp stays inactive. Official artwork unused |
| INT-SOCIAL | Social profiles | BLOCKED | Verified Americco profiles | Footer socials stay hidden |
| INT-AFFIL | Affiliations and recognition logos | BLOCKED | Verified Americco memberships and authorized logo use | Local preview may show labelled sample marks. Production is coded to hide them |
| INT-PAYMARKS | FastMyTrip payment marks | BLOCKED | Verified parent payment methods | Local preview may show labelled sample marks. Americco does not take payments |
| INT-OFFSITE | Off-site backups and monitoring | NOT STARTED | Provider choice and alert owners | Daily same-disk dumps only. No uptime monitor |
| INT-DNS-MAIL | DNS and mail preservation | PARTIAL | Owner approval before any further DNS change | Apex and `www` serve the preview. Mail records were preserved at cutover |

Missing business copy that blocks publication is listed once in [reports/client-requirements.md](reports/client-requirements.md).
