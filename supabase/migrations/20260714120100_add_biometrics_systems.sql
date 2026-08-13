-- Migration: 20260714120100_add_biometrics_systems.sql
-- Description: Add biometric measurements, diet log, recipes, and xp_challenges tables, and update routine/notes tables.

-- 1. Update routine with system_tag
ALTER TABLE public.routine ADD COLUMN IF NOT EXISTS system_tag TEXT;
-- Expecting 'Exercise', 'Diet', 'Work', 'Faith/Mind'

-- 2. Update notes with tags
ALTER TABLE public.notes ADD COLUMN IF NOT EXISTS tags TEXT[] DEFAULT '{}';

-- 3. biometric_measurements
CREATE TABLE IF NOT EXISTS public.biometric_measurements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    date DATE NOT NULL,
    height NUMERIC,
    weight NUMERIC,
    age INT,
    bmi NUMERIC,
    waist NUMERIC,
    bicep NUMERIC,
    neck NUMERIC,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, date)
);
ALTER TABLE public.biometric_measurements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own biometric_measurements" ON public.biometric_measurements FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own biometric_measurements" ON public.biometric_measurements FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own biometric_measurements" ON public.biometric_measurements FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own biometric_measurements" ON public.biometric_measurements FOR DELETE USING (auth.uid() = user_id);

-- 4. diet_log
CREATE TABLE IF NOT EXISTS public.diet_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    date DATE NOT NULL,
    calories_consumed INT DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, date)
);
ALTER TABLE public.diet_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own diet_log" ON public.diet_log FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own diet_log" ON public.diet_log FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own diet_log" ON public.diet_log FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own diet_log" ON public.diet_log FOR DELETE USING (auth.uid() = user_id);

-- 5. recipes
CREATE TABLE IF NOT EXISTS public.recipes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    name TEXT NOT NULL,
    ingredients TEXT,
    instructions TEXT,
    calories INT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.recipes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own recipes" ON public.recipes FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own recipes" ON public.recipes FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own recipes" ON public.recipes FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own recipes" ON public.recipes FOR DELETE USING (auth.uid() = user_id);

-- 6. xp_challenges
CREATE TABLE IF NOT EXISTS public.xp_challenges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public.profile(id) ON DELETE CASCADE DEFAULT auth.uid(),
    title TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'not_chosen', -- 'done', 'underway', 'not_chosen', 'failed'
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.xp_challenges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own xp_challenges" ON public.xp_challenges FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can update own xp_challenges" ON public.xp_challenges FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own xp_challenges" ON public.xp_challenges FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own xp_challenges" ON public.xp_challenges FOR DELETE USING (auth.uid() = user_id);

-- Enable Realtime for the new telemetry tables
alter publication supabase_realtime add table public.biometric_measurements;
alter publication supabase_realtime add table public.diet_log;
alter publication supabase_realtime add table public.xp_challenges;
