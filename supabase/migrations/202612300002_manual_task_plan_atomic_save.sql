BEGIN;

ALTER TABLE public.challenge_tasks
    ADD COLUMN task_kind TEXT,
    ADD COLUMN frequency_count INTEGER;

UPDATE public.challenge_tasks
SET task_kind = CASE
    WHEN measurement_unit IS NOT NULL AND length(trim(measurement_unit)) > 0 THEN 'quantitative'
    ELSE 'execution'
END,
frequency_count = CASE WHEN frequency = 'weekly' THEN 1 ELSE NULL END;

-- Normalize legacy blank units without discarding any measured value.
UPDATE public.challenge_tasks
SET measurement_unit = NULL
WHERE task_kind = 'execution' AND measurement_unit IS NOT NULL;

ALTER TABLE public.challenge_tasks
    ALTER COLUMN task_kind SET DEFAULT 'execution',
    ALTER COLUMN task_kind SET NOT NULL,
    DROP CONSTRAINT valid_task_frequency,
    ADD CONSTRAINT valid_task_frequency
        CHECK (frequency IN ('once', 'daily', 'weekly', 'challenge')),
    ADD CONSTRAINT valid_task_frequency_count
        CHECK (
            (frequency IN ('once', 'daily') AND frequency_count IS NULL)
            OR (frequency = 'weekly' AND frequency_count IS NOT NULL AND frequency_count BETWEEN 1 AND 7)
            OR (frequency = 'challenge' AND frequency_count IS NOT NULL AND frequency_count >= 1)
        ),
    ADD CONSTRAINT valid_task_kind
        CHECK (
            (task_kind = 'execution' AND measurement_unit IS NULL AND target_value IS NULL)
            OR (task_kind = 'quantitative' AND measurement_unit IS NOT NULL AND length(trim(measurement_unit)) > 0)
        );

-- Only the authenticated backend service invokes this RPC. The HTTP route
-- supplies creator_id from its verified session, never from the request body.
CREATE FUNCTION public.create_challenge_with_tasks(p_challenge JSONB, p_tasks JSONB)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
DECLARE
    saved_challenge public.challenges%ROWTYPE;
    saved_task public.challenge_tasks%ROWTYPE;
    task JSONB;
    saved_tasks JSONB := '[]'::JSONB;
    start_day INTEGER;
BEGIN
    IF jsonb_typeof(p_tasks) IS DISTINCT FROM 'array' THEN
        RAISE EXCEPTION 'Invalid task list' USING ERRCODE = '23514';
    END IF;

    INSERT INTO public.challenges (
        name, description, goal, category, duration_days, task_frequency,
        start_date, end_date, tags, challenge_type, min_participants,
        max_participants, creator_id, status
    )
    VALUES (
        p_challenge->>'name', p_challenge->>'description', p_challenge->>'goal',
        p_challenge->>'category', (p_challenge->>'duration_days')::INTEGER,
        p_challenge->>'task_frequency', (p_challenge->>'start_date')::DATE,
        (p_challenge->>'end_date')::DATE,
        ARRAY(SELECT jsonb_array_elements_text(COALESCE(p_challenge->'tags', '[]'::JSONB))),
        p_challenge->>'challenge_type', (p_challenge->>'min_participants')::INTEGER,
        (p_challenge->>'max_participants')::INTEGER,
        (p_challenge->>'creator_id')::UUID, 'draft'
    ) RETURNING * INTO saved_challenge;

    FOR task IN SELECT value FROM jsonb_array_elements(p_tasks)
    LOOP
        start_day := COALESCE(
            (task->>'day_number')::INTEGER,
            ((task->>'week_number')::INTEGER - 1) * 7 + 1
        );
        IF start_day IS NULL OR start_day < 1 OR start_day > saved_challenge.duration_days
           OR (task->>'frequency' = 'challenge'
               AND (task->>'frequency_count')::INTEGER > saved_challenge.duration_days - start_day + 1)
        THEN
            RAISE EXCEPTION 'Task schedule exceeds challenge duration' USING ERRCODE = '23514';
        END IF;

        INSERT INTO public.challenge_tasks (
            challenge_id, title, description, day_number, week_number,
            frequency, frequency_count, task_kind, measurement_unit, target_value
        )
        VALUES (
            saved_challenge.id, task->>'title', task->>'description',
            (task->>'day_number')::INTEGER, (task->>'week_number')::INTEGER,
            task->>'frequency', (task->>'frequency_count')::INTEGER, task->>'task_kind',
            task->>'measurement_unit', (task->>'target_value')::NUMERIC
        ) RETURNING * INTO saved_task;
        saved_tasks := saved_tasks || jsonb_build_array(to_jsonb(saved_task));
    END LOOP;

    RETURN to_jsonb(saved_challenge) || jsonb_build_object('tasks', saved_tasks);
END;
$$;

REVOKE ALL ON FUNCTION public.create_challenge_with_tasks(JSONB, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.create_challenge_with_tasks(JSONB, JSONB) TO service_role;

COMMIT;
