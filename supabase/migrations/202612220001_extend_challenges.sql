BEGIN;

ALTER TABLE public.challenges
    ADD COLUMN creator_id UUID REFERENCES auth.users(id),
    ADD COLUMN category TEXT,
    ADD COLUMN duration_days INTEGER,
    ADD COLUMN task_frequency TEXT,
    ADD COLUMN start_date DATE,
    ADD COLUMN end_date DATE,
    ADD COLUMN tags TEXT[] NOT NULL DEFAULT '{}',
    ADD COLUMN challenge_type TEXT NOT NULL DEFAULT 'private',
    ADD COLUMN min_participants INTEGER,
    ADD COLUMN max_participants INTEGER,
    ADD COLUMN status TEXT NOT NULL DEFAULT 'draft';

ALTER TABLE public.challenges
    ADD CONSTRAINT valid_duration
        CHECK (duration_days > 0),

    ADD CONSTRAINT valid_dates
        CHECK (end_date >= start_date),

    ADD CONSTRAINT valid_challenge_type
        CHECK (challenge_type IN ('private', 'group', 'public')),

    ADD CONSTRAINT valid_min_participants
        CHECK (min_participants > 0),

    ADD CONSTRAINT valid_max_participants
        CHECK (max_participants > 0),

    ADD CONSTRAINT valid_participant_range
        CHECK (max_participants >= min_participants);

CREATE INDEX idx_challenges_creator_id
    ON public.challenges(creator_id);

COMMIT;