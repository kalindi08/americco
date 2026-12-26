# Americco Holidays

Follow [the repository instructions](docs/AGENTS.md) for all paths. Before editing, read
[PRD](docs/PRD.md), [architecture](docs/ARCHITECTURE.md), [rules](docs/RULES.md),
[design](docs/DESIGN.md), [tasks](docs/TASKS.md), [client requirements](docs/CLIENT_REQUIREMENTS.md),
[project status](docs/PROJECT_STATUS.md) and [memory](docs/MEMORY.md).
Also read [PROJECT_HANDOFF](docs/PROJECT_HANDOFF.md), [CHANGELOG](docs/CHANGELOG.md),
[BUG_TRACKER](docs/BUG_TRACKER.md), [PENDING_INTEGRATIONS](docs/PENDING_INTEGRATIONS.md)
and [PRODUCTION_CHECKLIST](docs/PRODUCTION_CHECKLIST.md) at session start.
Use TASKS for IDs, dependencies and acceptance. Record evidence in your handoff file, then update the tracking documents after each significant milestone and before ending the session.
Use [README](README.md) for local commands. Keep FastMyTrip disabled outside local mock tests.
No commits, pushes, deployments, real bookings or external changes without approval.
Distinguish IMPLEMENTED from VERIFIED. Do not start a new phase without authorization.

Cursor is the sole development agent for this repository. Follow [the collaboration rules](docs/AGENTS.md#11-sole-agent-ownership):
work from the prioritized TASKS backlog, keep evidence in `docs/handoffs/cursor.md`, read the archived
Codex handoff, keep the primary checkout on `main`, and ask before changing API contracts, migrations,
lockfiles, infrastructure or shared docs.

## Frontend Design Standards

- Always use the unslop skill when available for frontend
  development, redesigns and UI reviews.
- Avoid generic AI-generated design patterns.
- Prioritize distinctive visual identity and typography.
- Do not treat minimalism as removing all colour and visual feedback. Americco keeps its luxury identity while using distinctive, colourful utility icons. The floating dock is the place for that personality.
- Maintain accessibility, responsiveness and performance.
- Preserve existing business logic and functionality.
- Audit every completed page using the unslop skill
  before considering it finished.
