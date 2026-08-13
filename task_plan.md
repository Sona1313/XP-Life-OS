# XP Project Task Plan

## Phase 0: Initialization
- [x] Create directory structure and foundational files (`GEMINI.md`, `AGENTS.md`).
- [x] Log discovery questions and schema.

## Phase 1: B - Blueprint
- [ ] Answer Open Questions regarding SYSTEMS, BIOMETRICS, and NIGHTTIME Journal.
- [ ] Lock in the Data Schema in `AGENTS.md` (Already appended in initial draft, awaiting confirmation).

## Phase 2: L - Link (Integrations)
- [ ] Create Supabase project and apply schema migrations + RLS.
- [ ] Setup Edge Functions (Nightly streak, Recovery Insights).
- [ ] Configure `.env` with OpenAI API and Google OAuth.
- [ ] Establish Google Calendar sync.
- [ ] Establish Google Drive integration.

## Phase 3: A - Architect (3-Layer Build)
- [ ] Layer 1: Draft Architecture SOPs (`architecture/*.md`).
- [ ] Layer 2: Scaffold Routing/Navigation (Lovable).
- [ ] Layer 3: Build Telemetry, Directives, Systems, Biometrics UI.
- [ ] Layer 3: Build Journal and Recovery Insights modules.

## Phase 4: S - Stylize
- [ ] Apply design tokens (Dark theme, Teal/Purple/Coral).
- [ ] Apply Typography & iconography.

## Phase 5: T - Trigger (Deployment)
- [ ] Deploy to production hosting.
- [ ] Confirm PWA/iOS installable (manifest.json, service worker).
- [ ] Configure automation triggers (cron, webhooks, push).
