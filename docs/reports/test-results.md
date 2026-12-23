# Test and performance results

Checked on 23 December 2026 against the rebuilt local Compose stack on port 3100.

## Automated

| Check | Result |
| --- | --- |
| `npm run format:check` | passed |
| `npm run lint` | passed |
| `npm run typecheck` | passed |
| Web unit tests | 98 passed |
| Playwright | 56 passed |
| API unit tests from the earlier run in this task | 149 passed |
| Compose checks from the earlier run in this task | 5 passed |

## Browser

- Desktop 1440: Where to Next, Asia region, About, UK office, Bali holiday, Customize, Help, Contact.
- Phone 390 and 320: homepage, destinations, About, offices. No horizontal overflow at 320.
- Reduced motion: continent-card transforms are limited to `prefers-reduced-motion: no-preference`.
- Keyboard: destination and holiday directory axe checks passed in Playwright at 320, 390, 768 and 1440.
- Flight sample search remained available in the earlier run of this task.

## Performance notes

- No Lighthouse run was recorded in this handoff.
- Sitemap generation lists countries and cities. Attraction URLs were left out so sitemap generation stays inside the catalogue read limit of 240 requests per minute.
- Images continue to use the existing local photograph component.

Screenshots are in [screenshots](screenshots/).
