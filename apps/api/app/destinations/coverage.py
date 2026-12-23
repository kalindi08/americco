"""Holiday-package coverage rules.

The owner confirmed holiday planning for every independent country except
Pakistan and North Korea. Territories stay listed separately and are not
added to the holiday catalogue until the owner decides otherwise. These
exclusions apply only to holiday-package destinations.
"""

from typing import Final

HOLIDAY_EXCLUSIONS: Final[frozenset[str]] = frozenset({"PK", "KP"})
CHECKED_ON: Final = "2026-12-23"
ISO_SOURCE: Final = "mledoze/countries, derived from ISO 3166 and UN membership"
ZONE_SOURCE: Final = "IANA tz database zone.tab"
