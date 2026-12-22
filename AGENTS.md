# Americco Holidays

Follow [the repository instructions](docs/AGENTS.md) for all paths. Before editing, read
[PRD](docs/PRD.md), [architecture](docs/ARCHITECTURE.md), [rules](docs/RULES.md),
[design](docs/DESIGN.md), [tasks](docs/TASKS.md) and [memory](docs/MEMORY.md).
Use TASKS for IDs, dependencies and acceptance. Record evidence in your handoff file, then in TASKS and MEMORY after owner review.
Use [README](README.md) for local commands. Keep FastMyTrip disabled outside local mock tests.
No commits, pushes, deployments, real bookings or external changes without approval.

Codex and Cursor share this repository. Follow [the collaboration rules](docs/AGENTS.md#11-multi-agent-collaboration):
work only on tasks the owner assigns, keep your own file in `docs/handoffs/` and read the other agent's,
use one branch per task and one worktree per agent, and ask before changing API contracts, migrations,
lockfiles, infrastructure or shared docs.

## Frontend Design Standards

- Always use the unslop skill when available for frontend
  development, redesigns and UI reviews.
- Avoid generic AI-generated design patterns.
- Prioritize distinctive visual identity and typography.
- Maintain accessibility, responsiveness and performance.
- Preserve existing business logic and functionality.
- Audit every completed page using the unslop skill
  before considering it finished.
