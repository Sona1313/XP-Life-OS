# GEMINI.md — XP Project (Antigravity-specific rules)

## Halt condition
Do not write to /tools until AGENTS.md's data schema is confirmed and task_plan.md has an approved blueprint.

## Behavioral rules
- Dark theme only. Palette is fixed — see AGENTS.md design tokens. Do not introduce new accent colors without approval.
- All new UI copy must use the F1 terminology glossary in AGENTS.md. Never mix in generic SaaS language ("dashboard," "widget," "card") in user-facing copy — those words are fine in code/comments only.
- XP, streaks, and Recovery-Insight percentages must always be computed from real Supabase data. Never hardcode placeholder numbers into a shipped screen.

## Self-annealing
On any tool failure: read the stack trace, patch tools/, retest, then update the matching architecture/*.md file with the new constraint so it isn't rediscovered.
