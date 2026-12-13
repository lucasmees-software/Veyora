
-- =========================================================
-- VEYORA
-- Migration 001: Profiles and Exercises
-- Database: Supabase / PostgreSQL
-- =========================================================

BEGIN;

-- ---------------------------------------------------------
-- 1. PROFILES
-- ---------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY
        REFERENCES auth.users(id) ON DELETE CASCADE,

    display_name TEXT,

    locale TEXT NOT NULL DEFAULT 'nl-NL',

    theme TEXT NOT NULL DEFAULT 'system'
        CHECK (theme IN ('light', 'dark', 'system')),

    experience_level TEXT
        CHECK (
            experience_level IS NULL
            OR experience_level IN (
                'beginner',
                'intermediate',
                'advanced'
            )
        ),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT profiles_display_name_length 
        CHECK (
            display_name IS NULL
            OR (
                char_length(display_name) BETWEEN 1 AND 60
                AND display_name = BTRIM(display_name)
            )
        ),

    CONSTRAINT profiles_locale_length
        CHECK (char_length(locale) BETWEEN 2 AND 10)
);

-- ---------------------------------------------------------
-- 2. EXERCISES
-- ---------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name TEXT NOT NULL,

    slug TEXT NOT NULL UNIQUE,

    description TEXT,

    instructions TEXT[] NOT NULL DEFAULT '{}',

    muscle_groups TEXT[] NOT NULL DEFAULT '{}',

    exercise_type TEXT NOT NULL
        CHECK (
            exercise_type IN (
                'strength',
                'cardio',
                'mobility',
                'other'
            )
        ),

    equipment TEXT[] NOT NULL DEFAULT '{}',

    difficulty TEXT
        CHECK (
            difficulty IS NULL
            OR difficulty IN (
                'beginner',
                'intermediate',
                'advanced'
            )
        ),

    image_url TEXT,

    is_active BOOLEAN NOT NULL DEFAULT TRUE,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT exercises_name_length
        CHECK (char_length(BTRIM(name)) BETWEEN 1 AND 120),

    CONSTRAINT exercises_slug_format
        CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),

    CONSTRAINT exercises_description_length
        CHECK (
            description IS NULL
            OR char_length(description) <= 2000
        ),

    CONSTRAINT exercises_instructions_limit
        CHECK (cardinality(instructions) <= 30),

    CONSTRAINT exercises_muscle_groups_limit
        CHECK (cardinality(muscle_groups) <= 20),

    CONSTRAINT exercises_equipment_limit
        CHECK (cardinality(equipment) <= 20)
);

-- ---------------------------------------------------------
-- 3. AUTOMATIC UPDATED_AT
-- ---------------------------------------------------------

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_set_updated_at
ON public.profiles;

CREATE TRIGGER profiles_set_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS exercises_set_updated_at
ON public.exercises;

CREATE TRIGGER exercises_set_updated_at
BEFORE UPDATE ON public.exercises
FOR EACH ROW
EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------
-- 4. AUTOMATIC PROFILE CREATION
-- ---------------------------------------------------------

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    INSERT INTO public.profiles (id)
    VALUES (NEW.id)
    ON CONFLICT (id) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created
ON auth.users;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();

-- Also create profiles for existing Auth users.
INSERT INTO public.profiles (id)
SELECT id
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------
-- 5. INDEXES
-- ---------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_exercises_active
ON public.exercises (name)
WHERE is_active = TRUE;

CREATE INDEX IF NOT EXISTS idx_exercises_type
ON public.exercises (exercise_type)
WHERE is_active = TRUE;

-- ---------------------------------------------------------
-- 6. ENABLE ROW LEVEL SECURITY
-- ---------------------------------------------------------

ALTER TABLE public.profiles
ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.exercises
ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------
-- 7. REMOVE OLD POLICIES IF THEY EXIST
-- ---------------------------------------------------------

DROP POLICY IF EXISTS "Users can view their own profile"
ON public.profiles;

DROP POLICY IF EXISTS "Users can update their own profile"
ON public.profiles;

DROP POLICY IF EXISTS "Authenticated users can view active exercises"
ON public.exercises;

-- ---------------------------------------------------------
-- 8. PROFILES SECURITY POLICIES
-- ---------------------------------------------------------

CREATE POLICY "Users can view their own profile"
ON public.profiles
FOR SELECT
TO authenticated
USING (
    (SELECT auth.uid()) = id
);

CREATE POLICY "Users can update their own profile"
ON public.profiles
FOR UPDATE
TO authenticated
USING (
    (SELECT auth.uid()) = id
)
WITH CHECK (
    (SELECT auth.uid()) = id
);

-- No client-side INSERT or DELETE policy.
-- Profiles are created by the trusted Auth trigger.

-- ---------------------------------------------------------
-- 9. EXERCISES SECURITY POLICIES
-- ---------------------------------------------------------

CREATE POLICY "Authenticated users can view active exercises"
ON public.exercises
FOR SELECT
TO authenticated
USING (
    is_active = TRUE
);

-- No client-side INSERT, UPDATE or DELETE policies.
-- Exercise management will be handled through a trusted
-- administrative process.

-- ---------------------------------------------------------
-- 10. DATABASE PERMISSIONS
-- ---------------------------------------------------------

REVOKE ALL ON TABLE public.profiles FROM anon;
REVOKE ALL ON TABLE public.exercises FROM anon;

GRANT SELECT, UPDATE
ON TABLE public.profiles
TO authenticated;

GRANT SELECT
ON TABLE public.exercises
TO authenticated;

COMMIT;

-- =========================================================
-- END OF VEYORA MIGRATION 001
-- =========================================================
