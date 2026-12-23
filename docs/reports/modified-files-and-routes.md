# Modified files and routes

Local branch: `feat/secondary-pages`. Not committed, pushed or deployed.

## New public routes

- `/about`
- `/contact`
- `/help`
- `/customize`
- `/our-offices/[country]` for India, United States, United Kingdom, Singapore and Kenya

## Changed public routes

- `/`
- `/destinations`
- `/destinations/region/[slug]`
- `/destinations/[country]`
- `/destinations/[country]/[city]`
- `/destinations/[country]/[city]/[attraction]`
- `/holidays`
- `/holidays/[slug]`
- `/our-offices`
- `/sitemap.xml`
- not-found and error pages
- legacy redirects for `/about.php`, `/contact.php`, `/destination.php`, `/package-details.php`

## API and data files

- `apps/api/app/destinations/coverage.py`
- `apps/api/app/destinations/expand_coverage.py`
- `apps/api/app/destinations/iso_facts.json`
- `apps/api/app/destinations/territories.json`
- `apps/api/app/destinations/completeness.py`
- `apps/api/app/destinations/content.json`
- `apps/api/app/destinations/importer.py`

## Web files

See `git status` on `feat/secondary-pages`. Notable new UI modules:

- `apps/web/features/company/hero.tsx`
- `apps/web/features/catalog/skeleton.tsx`
- `apps/web/features/destinations/quote.tsx`
- `apps/web/features/offices/map.tsx`
- directory and detail route-group layouts

Homepage hero, logo, navigation and Featured Destinations were left in place.
