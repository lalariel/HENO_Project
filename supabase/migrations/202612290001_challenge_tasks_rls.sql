BEGIN;

ALTER TABLE public.challenge_tasks
    ENABLE ROW LEVEL SECURITY;

CREATE POLICY challenge_tasks_select_own
ON public.challenge_tasks
FOR SELECT
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.challenges AS c
        WHERE c.id = challenge_tasks.challenge_id
          AND c.creator_id = auth.uid()
    )
);

CREATE POLICY challenge_tasks_insert_own_draft
ON public.challenge_tasks
FOR INSERT
TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.challenges AS c
        WHERE c.id = challenge_tasks.challenge_id
          AND c.creator_id = auth.uid()
          AND c.status = 'draft'
    )
);

CREATE POLICY challenge_tasks_update_own_draft
ON public.challenge_tasks
FOR UPDATE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.challenges AS c
        WHERE c.id = challenge_tasks.challenge_id
          AND c.creator_id = auth.uid()
          AND c.status = 'draft'
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.challenges AS c
        WHERE c.id = challenge_tasks.challenge_id
          AND c.creator_id = auth.uid()
          AND c.status = 'draft'
    )
);

CREATE POLICY challenge_tasks_delete_own_draft
ON public.challenge_tasks
FOR DELETE
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.challenges AS c
        WHERE c.id = challenge_tasks.challenge_id
          AND c.creator_id = auth.uid()
          AND c.status = 'draft'
    )
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.challenge_tasks TO authenticated;

GRANT SELECT (id, creator_id, status) ON public.challenges TO authenticated;

COMMIT;


