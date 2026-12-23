# Destination coverage

Checked on 23 December 2026.

## Policy

- Holiday-package destinations: every UN member country except Pakistan (`PK`) and North Korea (`KP`).
- Supported countries: **192**.
- Exclusions live in `apps/api/app/destinations/coverage.py`.
- Territories and travel markets are listed separately in `apps/api/app/destinations/territories.json` and are not added to the holiday catalogue.
- ISO facts come from the maintained country dataset and IANA `zone.tab`.
- Unverified editorial content stays in `review` / draft status.

## Continent counts

| Continent | Countries |
| --- | ---: |
| Asia | 44 |
| Europe | 45 |
| Africa | 54 |
| North America | 23 |
| South America | 12 |
| Oceania | 14 |

Asia excludes Pakistan and North Korea.

## What every supported country currently has

- Country page
- Capital, currencies, languages and time zones where the ISO dataset provides them
- Request a quote or Customize a holiday when no sample package exists
- Draft label until an editor verifies the facts

## What is not invented

New country rows do not include fabricated overviews, cities, attractions, galleries, visa advice, prices, hotels or confirmed packages. ISO-only summaries currently read as reference facts and still need editorial replacement.

## Completeness

See [destination-completeness.md](destination-completeness.md).

- Countries missing at least one editorial field: 192
- Countries with a licensed photograph: 46
- Countries with at least one city: 46
- Countries with a labelled sample holiday: 6
