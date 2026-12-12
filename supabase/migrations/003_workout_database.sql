
-- =========================================================
-- VEYORA
-- Migration 003: Workout Database
-- =========================================================

BEGIN;

-- =========================================================
-- 1. SHARED UPDATED_AT FUNCTION
-- =========================================================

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

-- =========================================================
-- 2. WORKOUT PLANS
-- =========================================================

CREATE TABLE public.workout_plans (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    name TEXT NOT NULL,
    description TEXT,
    goal TEXT,

    source TEXT NOT NULL DEFAULT 'manual'
        CHECK (source IN ('manual', 'ai')),

    status TEXT NOT NULL DEFAULT 'draft'
        CHECK (status IN ('draft', 'active', 'archived')),

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT workout_plans_name_length
        CHECK (char_length(BTRIM(name)) BETWEEN 1 AND 120)
);

-- =========================================================
-- 3. WORKOUT DAYS
-- =========================================================

CREATE TABLE public.workout_days (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    plan_id UUID NOT NULL
        REFERENCES public.workout_plans(id) ON DELETE CASCADE,

    day_index SMALLINT NOT NULL,
    name TEXT NOT NULL,
    estimated_minutes SMALLINT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT workout_days_index_positive
        CHECK (day_index >= 0),

    CONSTRAINT workout_days_duration_positive
        CHECK (estimated_minutes IS NULL OR estimated_minutes > 0),

    CONSTRAINT workout_days_unique_index
        UNIQUE (plan_id, day_index)
);

-- =========================================================
-- 4. WORKOUT EXERCISES
-- =========================================================

CREATE TABLE public.workout_exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    workout_day_id UUID NOT NULL
        REFERENCES public.workout_days(id) ON DELETE CASCADE,

    exercise_id UUID NOT NULL
        REFERENCES public.exercises(id) ON DELETE RESTRICT,

    position SMALLINT NOT NULL,
    target_sets SMALLINT NOT NULL,

    target_reps_min SMALLINT,
    target_reps_max SMALLINT,

    rest_seconds SMALLINT,
    notes TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT workout_exercises_position_positive
        CHECK (position >= 0),

    CONSTRAINT workout_exercises_sets_positive
        CHECK (target_sets BETWEEN 1 AND 50),

    CONSTRAINT workout_exercises_reps_valid
        CHECK (
            (
                target_reps_min IS NULL
                AND target_reps_max IS NULL
            )
            OR (
                target_reps_min > 0
                AND target_reps_max >= target_reps_min
            )
        ),

    CONSTRAINT workout_exercises_rest_valid
        CHECK (rest_seconds IS NULL OR rest_seconds >= 0),

    CONSTRAINT workout_exercises_unique_position
        UNIQUE (workout_day_id, position)
);

-- =========================================================
-- 5. WORKOUT SESSIONS
-- =========================================================

CREATE TABLE public.workout_sessions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    plan_day_id UUID
        REFERENCES public.workout_days(id) ON DELETE SET NULL,

    title TEXT NOT NULL,
    scheduled_for TIMESTAMPTZ,

    status TEXT NOT NULL DEFAULT 'planned'
        CHECK (
            status IN (
                'planned',
                'in_progress',
                'completed',
                'skipped',
                'cancelled'
            )
        ),

    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    duration_minutes INTEGER,

    notes TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT workout_sessions_duration_valid
        CHECK (duration_minutes IS NULL OR duration_minutes >= 0),

    CONSTRAINT workout_sessions_completion_valid
        CHECK (
            completed_at IS NULL
            OR started_at IS NULL
            OR completed_at >= started_at
        )
);

-- =========================================================
-- 6. SESSION EXERCISES
-- =========================================================

CREATE TABLE public.session_exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    session_id UUID NOT NULL
        REFERENCES public.workout_sessions(id) ON DELETE CASCADE,

    exercise_id UUID
        REFERENCES public.exercises(id) ON DELETE SET NULL,

    exercise_name_snapshot TEXT NOT NULL,
    position SMALLINT NOT NULL,
    notes TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT session_exercises_position_positive
        CHECK (position >= 0),

    CONSTRAINT session_exercises_unique_position
        UNIQUE (session_id, position)
);

-- =========================================================
-- 7. EXERCISE SETS
-- =========================================================

CREATE TABLE public.exercise_sets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    session_exercise_id UUID NOT NULL
        REFERENCES public.session_exercises(id) ON DELETE CASCADE,

    set_number SMALLINT NOT NULL,
    reps SMALLINT,
    weight_kg NUMERIC(7,2),
    duration_seconds INTEGER,
    distance_meters NUMERIC(10,2),
    completed_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT exercise_sets_number_positive
        CHECK (set_number BETWEEN 1 AND 100),

    CONSTRAINT exercise_sets_reps_valid
        CHECK (reps IS NULL OR reps >= 0),

    CONSTRAINT exercise_sets_weight_valid
        CHECK (weight_kg IS NULL OR weight_kg >= 0),

    CONSTRAINT exercise_sets_duration_valid
        CHECK (duration_seconds IS NULL OR duration_seconds >= 0),

    CONSTRAINT exercise_sets_distance_valid
        CHECK (distance_meters IS NULL OR distance_meters >= 0),

    CONSTRAINT exercise_sets_unique_number
        UNIQUE (session_exercise_id, set_number)
);

-- =========================================================
-- 8. PROGRESS ENTRIES
-- =========================================================

CREATE TABLE public.progress_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    entry_type TEXT NOT NULL
        CHECK (
            entry_type IN (
                'body_weight',
                'measurement',
                'other'
            )
        ),

    value NUMERIC(12,3) NOT NULL,
    unit TEXT NOT NULL,

    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    notes TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT progress_entries_value_valid
        CHECK (value >= 0)
);

-- =========================================================
-- 9. AI REQUESTS
-- =========================================================

CREATE TABLE public.ai_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    status TEXT NOT NULL DEFAULT 'pending'
        CHECK (
            status IN (
                'pending',
                'processing',
                'completed',
                'failed'
            )
        ),

    input_summary TEXT,
    model_name TEXT,
    tokens_used INTEGER,
    error_code TEXT,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMPTZ,

    CONSTRAINT ai_requests_tokens_valid
        CHECK (tokens_used IS NULL OR tokens_used >= 0)
);

-- =========================================================
-- 10. SUBSCRIPTIONS
-- =========================================================

CREATE TABLE public.subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID NOT NULL UNIQUE
        REFERENCES public.profiles(id) ON DELETE CASCADE,

    tier TEXT NOT NULL DEFAULT 'free'
        CHECK (tier IN ('free', 'premium')),

    status TEXT NOT NULL DEFAULT 'active'
        CHECK (
            status IN (
                'incomplete',
                'trialing',
                'active',
                'past_due',
                'canceled',
                'expired'
            )
        ),

    provider TEXT
        CHECK (
            provider IS NULL
            OR provider IN ('stripe', 'other')
        ),

    provider_customer_id TEXT UNIQUE,
    provider_subscription_id TEXT UNIQUE,

    current_period_start TIMESTAMPTZ,
    current_period_end TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT subscriptions_period_valid
        CHECK (
            current_period_end IS NULL
            OR current_period_start IS NULL
            OR current_period_end >= current_period_start
        )
);

-- =========================================================
-- 11. UPDATED_AT TRIGGERS
-- =========================================================

CREATE TRIGGER workout_plans_set_updated_at
BEFORE UPDATE ON public.workout_plans
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER workout_days_set_updated_at
BEFORE UPDATE ON public.workout_days
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER workout_exercises_set_updated_at
BEFORE UPDATE ON public.workout_exercises
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER workout_sessions_set_updated_at
BEFORE UPDATE ON public.workout_sessions
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER session_exercises_set_updated_at
BEFORE UPDATE ON public.session_exercises
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER exercise_sets_set_updated_at
BEFORE UPDATE ON public.exercise_sets
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER subscriptions_set_updated_at
BEFORE UPDATE ON public.subscriptions
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =========================================================
-- 12. INDEXES
-- =========================================================

CREATE INDEX idx_workout_plans_user
ON public.workout_plans(user_id);

CREATE INDEX idx_workout_days_plan
ON public.workout_days(plan_id);

CREATE INDEX idx_workout_exercises_day
ON public.workout_exercises(workout_day_id);

CREATE INDEX idx_workout_sessions_user_date
ON public.workout_sessions(user_id, scheduled_for);

CREATE INDEX idx_workout_sessions_user_status
ON public.workout_sessions(user_id, status);

CREATE INDEX idx_session_exercises_session
ON public.session_exercises(session_id);

CREATE INDEX idx_exercise_sets_session_exercise
ON public.exercise_sets(session_exercise_id);

CREATE INDEX idx_progress_entries_user_date
ON public.progress_entries(user_id, recorded_at DESC);

CREATE INDEX idx_ai_requests_user_date
ON public.ai_requests(user_id, created_at DESC);

-- =========================================================
-- 13. ENABLE ROW LEVEL SECURITY
-- =========================================================

ALTER TABLE public.workout_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_days ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_sets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.progress_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;

-- =========================================================
-- 14. WORKOUT PLANS POLICIES
-- =========================================================

CREATE POLICY "Users can view their own workout plans"
ON public.workout_plans
FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can create their own workout plans"
ON public.workout_plans
FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own workout plans"
ON public.workout_plans
FOR UPDATE TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete their own workout plans"
ON public.workout_plans
FOR DELETE TO authenticated
USING ((SELECT auth.uid()) = user_id);

-- =========================================================
-- 15. WORKOUT DAYS POLICIES
-- =========================================================

CREATE POLICY "Users can view their own workout days"
ON public.workout_days
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.workout_plans wp
        WHERE wp.id = workout_days.plan_id
          AND wp.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can create their own workout days"
ON public.workout_days
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.workout_plans wp
        WHERE wp.id = workout_days.plan_id
          AND wp.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can update their own workout days"
ON public.workout_days
FOR UPDATE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.workout_plans wp
        WHERE wp.id = workout_days.plan_id
          AND wp.user_id = (SELECT auth.uid())
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.workout_plans wp
        WHERE wp.id = workout_days.plan_id
          AND wp.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can delete their own workout days"
ON public.workout_days
FOR DELETE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.workout_plans wp
        WHERE wp.id = workout_days.plan_id
          AND wp.user_id = (SELECT auth.uid())
    )
);

-- =========================================================
-- 16. WORKOUT EXERCISES POLICIES
-- =========================================================

CREATE POLICY "Users can view their own planned exercises"
ON public.workout_exercises
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.workout_days wd
        JOIN public.workout_plans wp ON wp.id = wd.plan_id
        WHERE wd.id = workout_exercises.workout_day_id
          AND wp.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can create their own planned exercises"
ON public.workout_exercises
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.workout_days wd
        JOIN public.workout_plans wp ON wp.id = wd.plan_id
        WHERE wd.id = workout_exercises.workout_day_id
          AND wp.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can update their own planned exercises"
ON public.workout_exercises
FOR UPDATE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.workout_days wd
        JOIN public.workout_plans wp ON wp.id = wd.plan_id
        WHERE wd.id = workout_exercises.workout_day_id
          AND wp.user_id = (SELECT auth.uid())
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.workout_days wd
        JOIN public.workout_plans wp ON wp.id = wd.plan_id
        WHERE wd.id = workout_exercises.workout_day_id
          AND wp.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can delete their own planned exercises"
ON public.workout_exercises
FOR DELETE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.workout_days wd
        JOIN public.workout_plans wp ON wp.id = wd.plan_id
        WHERE wd.id = workout_exercises.workout_day_id
          AND wp.user_id = (SELECT auth.uid())
    )
);

-- =========================================================
-- 17. WORKOUT SESSIONS POLICIES
-- =========================================================

CREATE POLICY "Users can view their own workout sessions"
ON public.workout_sessions
FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can create their own workout sessions"
ON public.workout_sessions
FOR INSERT TO authenticated
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (
        plan_day_id IS NULL
        OR EXISTS (
            SELECT 1
            FROM public.workout_days wd
            JOIN public.workout_plans wp ON wp.id = wd.plan_id
            WHERE wd.id = workout_sessions.plan_day_id
              AND wp.user_id = (SELECT auth.uid())
        )
    )
);

CREATE POLICY "Users can update their own workout sessions"
ON public.workout_sessions
FOR UPDATE TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK (
    user_id = (SELECT auth.uid())
    AND (
        plan_day_id IS NULL
        OR EXISTS (
            SELECT 1
            FROM public.workout_days wd
            JOIN public.workout_plans wp ON wp.id = wd.plan_id
            WHERE wd.id = workout_sessions.plan_day_id
              AND wp.user_id = (SELECT auth.uid())
        )
    )
);

CREATE POLICY "Users can delete their own workout sessions"
ON public.workout_sessions
FOR DELETE TO authenticated
USING ((SELECT auth.uid()) = user_id);

-- =========================================================
-- 18. SESSION EXERCISES POLICIES
-- =========================================================

CREATE POLICY "Users can view their own session exercises"
ON public.session_exercises
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.workout_sessions ws
        WHERE ws.id = session_exercises.session_id
          AND ws.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can create their own session exercises"
ON public.session_exercises
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.workout_sessions ws
        WHERE ws.id = session_exercises.session_id
          AND ws.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can update their own session exercises"
ON public.session_exercises
FOR UPDATE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.workout_sessions ws
        WHERE ws.id = session_exercises.session_id
          AND ws.user_id = (SELECT auth.uid())
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.workout_sessions ws
        WHERE ws.id = session_exercises.session_id
          AND ws.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can delete their own session exercises"
ON public.session_exercises
FOR DELETE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.workout_sessions ws
        WHERE ws.id = session_exercises.session_id
          AND ws.user_id = (SELECT auth.uid())
    )
);

-- =========================================================
-- 19. EXERCISE SETS POLICIES
-- =========================================================

CREATE POLICY "Users can view their own exercise sets"
ON public.exercise_sets
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.session_exercises se
        JOIN public.workout_sessions ws ON ws.id = se.session_id
        WHERE se.id = exercise_sets.session_exercise_id
          AND ws.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can create their own exercise sets"
ON public.exercise_sets
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.session_exercises se
        JOIN public.workout_sessions ws ON ws.id = se.session_id
        WHERE se.id = exercise_sets.session_exercise_id
          AND ws.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can update their own exercise sets"
ON public.exercise_sets
FOR UPDATE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.session_exercises se
        JOIN public.workout_sessions ws ON ws.id = se.session_id
        WHERE se.id = exercise_sets.session_exercise_id
          AND ws.user_id = (SELECT auth.uid())
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.session_exercises se
        JOIN public.workout_sessions ws ON ws.id = se.session_id
        WHERE se.id = exercise_sets.session_exercise_id
          AND ws.user_id = (SELECT auth.uid())
    )
);

CREATE POLICY "Users can delete their own exercise sets"
ON public.exercise_sets
FOR DELETE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.session_exercises se
        JOIN public.workout_sessions ws ON ws.id = se.session_id
        WHERE se.id = exercise_sets.session_exercise_id
          AND ws.user_id = (SELECT auth.uid())
    )
);

-- =========================================================
-- 20. PROGRESS ENTRIES POLICIES
-- =========================================================

CREATE POLICY "Users can view their own progress entries"
ON public.progress_entries
FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can create their own progress entries"
ON public.progress_entries
FOR INSERT TO authenticated
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can update their own progress entries"
ON public.progress_entries
FOR UPDATE TO authenticated
USING ((SELECT auth.uid()) = user_id)
WITH CHECK ((SELECT auth.uid()) = user_id);

CREATE POLICY "Users can delete their own progress entries"
ON public.progress_entries
FOR DELETE TO authenticated
USING ((SELECT auth.uid()) = user_id);

-- ========================================================= 
-- 21. AI REQUESTS POLICIES
-- =========================================================

CREATE POLICY "Users can view their own AI requests"
ON public.ai_requests
FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

-- Only trusted server-side code should create or update AI logs.

-- =========================================================
-- 22. SUBSCRIPTIONS POLICIES
-- =========================================================

CREATE POLICY "Users can view their own subscription"
ON public.subscriptions
FOR SELECT TO authenticated
USING ((SELECT auth.uid()) = user_id);

-- Only trusted payment-provider webhooks should update subscriptions.

-- =========================================================
-- 23. DATABASE PERMISSIONS
-- =========================================================

REVOKE ALL ON
    public.workout_plans,
    public.workout_days,
    public.workout_exercises,
    public.workout_sessions,
    public.session_exercises,
    public.exercise_sets,
    public.progress_entries,
    public.ai_requests,
    public.subscriptions
FROM PUBLIC, anon, authenticated;


GRANT SELECT, INSERT, UPDATE, DELETE
ON
    public.workout_plans,
    public.workout_days,
    public.workout_exercises,
    public.workout_sessions,
    public.session_exercises,
    public.exercise_sets,
    public.progress_entries
TO authenticated;

GRANT SELECT
ON public.ai_requests, public.subscriptions
TO authenticated;

REVOKE ALL ON FUNCTION public.set_updated_at()
FROM PUBLIC, anon, authenticated;

COMMIT;

-- =========================================================
-- END OF MIGRATION 003
-- =========================================================
