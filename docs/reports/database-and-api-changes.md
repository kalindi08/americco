# Database and API changes

No migration and no lockfile change.

## Catalogue data

- `content.json` now includes ISO-only draft rows for the expanded country set.
- Seed remains insert-only (`on_conflict_do_nothing`). Existing country rows are not overwritten.
- The worker role cannot update countries, so older ISO summaries stay in the local database until a privileged refresh is approved.
- Importer rejects `PK` and `KP` as holiday-package destinations.

## API contract

Existing destination, package, office and enquiry endpoints are unchanged. Enquiry storage still covers flight, stay and bus only. Holiday quote storage was not added.

## FastMyTrip

Booking, payment and live availability stay disabled. No FastMyTrip endpoint was invented.
