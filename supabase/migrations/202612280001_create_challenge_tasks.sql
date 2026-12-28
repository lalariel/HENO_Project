
BEGIN;

CREATE TABLE public.challenge_tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    challenge_id UUID NOT NULL
        REFERENCES public.challenges(id)
        ON DELETE CASCADE,

    title TEXT NOT NULL,
    description TEXT,

    day_number INTEGER,
    week_number INTEGER,

    frequency TEXT NOT NULL DEFAULT 'once',

    measurement_unit TEXT,
    target_value NUMERIC,

    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_task_title
        CHECK (length(trim(title)) > 0),

    CONSTRAINT valid_task_day
        CHECK (day_number > 0),

    CONSTRAINT valid_task_week
        CHECK (week_number > 0),

    CONSTRAINT valid_task_schedule
        CHECK (
            (day_number IS NOT NULL AND week_number IS NULL)
            OR
            (day_number IS NULL AND week_number IS NOT NULL)
        ),

    CONSTRAINT valid_task_frequency
        CHECK (frequency IN ('once', 'daily', 'weekly')),

    CONSTRAINT valid_task_target
        CHECK (target_value >= 0),

    CONSTRAINT valid_measurement_unit
        CHECK (
            target_value IS NULL
            OR (
                measurement_unit IS NOT NULL
                AND length(trim(measurement_unit)) > 0
            )
        )
);

CREATE INDEX idx_challenge_tasks_challenge_id
    ON public.challenge_tasks(challenge_id);

ALTER TABLE public.challenge_tasks
    ENABLE ROW LEVEL SECURITY;

COMMIT;
