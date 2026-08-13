# Multi-Agent System — XP Project

This workspace uses three specialized agents. All tasks must be routed to the correct agent.

| Agent | Owns | Works On |
|---|---|---|
| 🎨 **Frontend** | All UI | Design system, components, pages, PWA manifest |
| ⚙️ **Backend + API** | Data + logic | Server Actions, API routes, OpenAI, Calendar, nutrition clients |
| 🔧 **Ops** | Infrastructure | Supabase schema/migrations, RLS, pg_cron, Edge Functions, Trigger.dev, web push, env setup |

---

## 🎨 Frontend Agent
- **Runs via**: `python .agents/frontend_agent.py`
- **Owns**: All visual and client-facing code
- **Works On**: CSS design tokens, UI components, Next.js pages/layouts, `manifest.json`, service worker registration
- **Does NOT**: write database queries, call third-party APIs directly, manage secrets

## ⚙️ Backend + API Agent
- **Runs via**: `python .agents/backend_api_agent.py`
- **Owns**: Application logic and data flows
- **Works On**: Next.js Server Actions, `/api/` route handlers, OpenAI wrapper, Google Calendar sync, nutrition client logic
- **Does NOT**: render UI, manage DB schemas/migrations, handle infra config

## 🔧 Ops Agent
- **Runs via**: `python .agents/ops_agent.py`
- **Owns**: Infrastructure, database, and automation
- **Works On**: Supabase SQL migrations, RLS policies, `pg_cron` schedules, Edge Functions, Trigger.dev workflows, VAPID/web push, `.env` setup
- **Does NOT**: write application UI or business logic
