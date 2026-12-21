# Security policy

Americco Holidays is a pre-release, local-only prototype. No production site, customer data, payments or live FastMyTrip integration exist in this repository yet. We still treat every security report seriously.

## Supported versions

Only the latest commit on `main` is supported. Feature branches and older commits receive no fixes.

## Reporting a vulnerability

Report vulnerabilities privately through GitHub:

1. Open the repository's **Security** tab.
2. Select **Report a vulnerability** and describe the issue.

Please include the affected file, route or component, steps to reproduce, the impact you expect, and any suggested fix.

**Do not** open a public issue, pull request or discussion about a vulnerability, and do not share details elsewhere until a fix is released.

The repository owner reviews each report, confirms whether it is valid, and tells you the outcome. No response times are guaranteed while the project is pre-release.

## Testing rules

- Test only against your own local copy started with `docker compose up`.
- Never test against americcoholidays.com, fastmytrip.com or any partner system without written permission from the owner.
- Never use real customer data, real payment details or real credentials.
- Do not run denial-of-service, social engineering or physical attacks.

## How we protect the project

- Secrets are generated locally into the ignored `.local/` folder and never committed. `.gitignore` also blocks keys, environment files, credentials and database dumps.
- The CI workflow scans for secrets (Gitleaks), vulnerable dependencies (npm audit, pip-audit) and container images (Trivy). It has run locally but not yet on GitHub.
- The web app uses a strict nonce-based Content Security Policy, loads images only from its own origin, and marks every page `noindex`.
- The FastMyTrip adapter is a disabled development mock. It cannot search, book or redirect customers.
- See [the foundation security boundaries](docs/FOUNDATION.md) and [the engineering rules](docs/RULES.md) for details.

If a secret is ever committed, treat it as compromised: rotate it first, then remove it from history with the owner's approval.
