# XP Engine Architecture

**Goal:** Leveling, streaks, and XP-per-lap math.

**Inputs:**
- Completed Directives.
- Daily activity logs.

**Logic / Rules:**
- XP-award logic when a Directive is marked complete via Supabase Edge Function.
- Nightly streak recalculation via Supabase Edge Function cron.
