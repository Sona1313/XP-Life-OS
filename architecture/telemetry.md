# Telemetry Architecture

**Goal:** Provide the central "cockpit" dashboard.

**Inputs:**
- Profile Data (XP, streaks, capacity)
- Directives (Race Control Log, Micro-Cycle Timeline)
- Biometrics (Mass, Fatigue, Energy)
- Routines (Core Pressures)

**Logic / Rules:**
- Real-time updates via Supabase Realtime.
- Visual elements strictly follow design tokens (Dark theme, Teal/Coral accents).
