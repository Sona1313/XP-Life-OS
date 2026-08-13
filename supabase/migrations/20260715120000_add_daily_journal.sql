-- Migration: 20260715120000_add_daily_journal.sql
-- Description: Add daily_journal table for tracking mind/diet/recovery routines.

CREATE TABLE IF NOT EXISTS public.daily_journal (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    date DATE NOT NULL,
    read BOOLEAN,
    sunlight BOOLEAN,
    stretch BOOLEAN,
    sugar BOOLEAN,
    caffeine BOOLEAN,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, date)
);

ALTER TABLE public.daily_journal ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own daily_journal" ON public.daily_journal FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own daily_journal" ON public.daily_journal FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own daily_journal" ON public.daily_journal FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own daily_journal" ON public.daily_journal FOR DELETE USING (auth.uid() = user_id);

-- Enable Realtime for the new table
alter publication supabase_realtime add table public.daily_journal;
