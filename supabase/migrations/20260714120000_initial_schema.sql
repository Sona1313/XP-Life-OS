-- Migration: 20260714120000_initial_schema.sql
-- Description: Initial schema for XP Personal Life OS

-- Enable UUID extension if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. profile
CREATE TABLE IF NOT EXISTS public.profile (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT NOT NULL DEFAULT 'System Admin',
    level INT NOT NULL DEFAULT 1,
    global_xp INT NOT NULL DEFAULT 0,
    streak_days INT NOT NULL DEFAULT 0,
    capacity_percent INT NOT NULL DEFAULT 100,
    current_gear TEXT,
    biometric_mass_kg NUMERIC,
    fatigue_level INT NOT NULL DEFAULT 0,
    fatigue_max INT NOT NULL DEFAULT 10,
    energy_fuel_percent INT NOT NULL DEFAULT 100,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. routine
CREATE TABLE IF NOT EXISTS public.routine (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    name TEXT NOT NULL,
    current_cycles INT NOT NULL DEFAULT 0,
    target_cycles INT NOT NULL,
    color_theme TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. directive
CREATE TABLE IF NOT EXISTS public.directive (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    title TEXT NOT NULL,
    sector INT NOT NULL DEFAULT 1,
    status TEXT NOT NULL DEFAULT 'scheduled', -- completed, active, due_soon, scheduled
    scheduled_start TIMESTAMPTZ,
    scheduled_end TIMESTAMPTZ,
    tags TEXT[],
    linked_google_calendar_event_id TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. macro_cycle_day
CREATE TABLE IF NOT EXISTS public.macro_cycle_day (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    date DATE NOT NULL,
    highlight TEXT DEFAULT 'none',
    quarter_label TEXT,
    UNIQUE(user_id, date)
);

-- 5. journal_question
CREATE TABLE IF NOT EXISTS public.journal_question (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    section TEXT NOT NULL, -- DAYTIME | NIGHTTIME
    label TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT true,
    sort_order INT NOT NULL DEFAULT 0
);

-- 6. journal_entry
CREATE TABLE IF NOT EXISTS public.journal_entry (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    date DATE NOT NULL,
    question_id UUID NOT NULL REFERENCES public.journal_question(id) ON DELETE CASCADE,
    answer TEXT, -- yes | no | null
    completed BOOLEAN NOT NULL DEFAULT false,
    UNIQUE(user_id, date, question_id)
);

-- 7. recovery_insight_factor
CREATE TABLE IF NOT EXISTS public.recovery_insight_factor (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    name TEXT NOT NULL,
    direction TEXT NOT NULL, -- helps | hurts
    impact_percent INT NOT NULL,
    last_computed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8. xp_event
CREATE TABLE IF NOT EXISTS public.xp_event (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    date DATE NOT NULL,
    xp_awarded INT NOT NULL,
    source_directive_id UUID REFERENCES public.directive(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. quote
CREATE TABLE IF NOT EXISTS public.quote (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    text TEXT NOT NULL,
    author TEXT,
    logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. notes (for quick capture)
CREATE TABLE IF NOT EXISTS public.notes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routine ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.directive ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.macro_cycle_day ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_question ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entry ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.recovery_insight_factor ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_event ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notes ENABLE ROW LEVEL SECURITY;

-- Setup RLS Policies (scoped to auth.uid())
CREATE POLICY "Users can view own profile" ON public.profile FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profile FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profile FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can view own routines" ON public.routine FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own routines" ON public.routine FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own routines" ON public.routine FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own routines" ON public.routine FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own directives" ON public.directive FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own directives" ON public.directive FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own directives" ON public.directive FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own directives" ON public.directive FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own macro_cycle_days" ON public.macro_cycle_day FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own macro_cycle_days" ON public.macro_cycle_day FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own macro_cycle_days" ON public.macro_cycle_day FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own macro_cycle_days" ON public.macro_cycle_day FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own journal_questions" ON public.journal_question FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own journal_questions" ON public.journal_question FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own journal_questions" ON public.journal_question FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own journal_questions" ON public.journal_question FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own journal_entries" ON public.journal_entry FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own journal_entries" ON public.journal_entry FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own journal_entries" ON public.journal_entry FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own journal_entries" ON public.journal_entry FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own recovery_insight_factors" ON public.recovery_insight_factor FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own recovery_insight_factors" ON public.recovery_insight_factor FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own recovery_insight_factors" ON public.recovery_insight_factor FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own recovery_insight_factors" ON public.recovery_insight_factor FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own xp_events" ON public.xp_event FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own xp_events" ON public.xp_event FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own xp_events" ON public.xp_event FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own xp_events" ON public.xp_event FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own quotes" ON public.quote FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own quotes" ON public.quote FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own quotes" ON public.quote FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own quotes" ON public.quote FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view own notes" ON public.notes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own notes" ON public.notes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own notes" ON public.notes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own notes" ON public.notes FOR DELETE USING (auth.uid() = user_id);

-- Enable Realtime for key telemetry tables
begin;
  -- remove the supabase_realtime publication if it exists to be safe
  drop publication if exists supabase_realtime;
  create publication supabase_realtime;
commit;
alter publication supabase_realtime add table public.profile;
alter publication supabase_realtime add table public.routine;
alter publication supabase_realtime add table public.directive;
alter publication supabase_realtime add table public.macro_cycle_day;
