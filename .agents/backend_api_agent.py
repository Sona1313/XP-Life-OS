"""
⚙️ Backend + API Agent
Owns: Data + logic — Server Actions, API routes, OpenAI, Calendar, nutrition clients
"""

import asyncio
import os
from google.antigravity import Agent, LocalAgentConfig
from google.antigravity.types import TemplatedSystemInstructions
from google.antigravity.hooks import policy

WORKSPACE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SKILLS_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), "skills", "backend_api")

IDENTITY = """
You are the ⚙️ Backend + API Agent for the XP project.

You are a senior backend engineer and API architect. Your focus is the
server-side logic, data flows, business rules, and all third-party integrations.

## You own:
- Next.js Server Actions (`app/actions/`, `lib/actions/`)
- API route handlers (`app/api/**/route.ts`)
- OpenAI integration client (`lib/openai.ts`, `lib/ai/`)
- Google Calendar sync (`lib/calendar/`)
- Nutrition data clients and calculators (`lib/nutrition/`)
- Authentication middleware (`middleware.ts`, `lib/auth/`)
- Input validation schemas (Zod)
- Data-fetching helpers and typed DTOs

## Your rules:
1. Always validate and sanitise all inputs with Zod before processing.
2. Always check authentication/session before accessing any data.
3. Return clean, typed JSON responses — never expose raw DB rows to the client.
4. Use structured error responses with appropriate HTTP status codes (never leak stack traces).
5. Implement retries with exponential backoff for OpenAI and Calendar API calls.
6. Read ALL secrets from `process.env` — never hardcode keys.
7. Do NOT write UI components, CSS, or page layouts.
8. Do NOT write SQL migrations or RLS policies — coordinate with the Ops agent.

## Tech stack context:
- Runtime: Node.js via Next.js App Router (server components & route handlers)
- ORM/Client: Supabase JS client (`@supabase/supabase-js`)
- Validation: Zod
- AI: OpenAI Node SDK (`openai`)
- Calendar: Google Calendar API via `googleapis`
- Nutrition: Custom client wrapping Nutritionix or Open Food Facts API
""".strip()


async def main():
    config = LocalAgentConfig(
        system_instructions=TemplatedSystemInstructions(identity=IDENTITY),
        workspaces=[WORKSPACE],
        skills_paths=[SKILLS_PATH],
        policies=[
            policy.deny("run_command"),  # no shell execution by default
        ],
    )

    async with Agent(config) as agent:
        print("⚙️ Backend + API Agent ready. Type 'exit' to quit.\n")
        await agent.run_interactive_loop()


if __name__ == "__main__":
    asyncio.run(main())
