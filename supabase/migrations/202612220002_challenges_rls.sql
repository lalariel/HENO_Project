BEGIN;

ALTER TABLE public.challenges
    ENABLE ROW LEVEL SECURITY;

CREATE POLICY challenges_select_own
ON public.challenges
FOR SELECT
TO authenticated
USING (auth.uid() = creator_id);

CREATE POLICY challenges_insert_own
ON public.challenges
FOR INSERT
TO authenticated
WITH CHECK (
    auth.uid() = creator_id
    AND status = 'draft'
);

CREATE POLICY challenges_update_own
ON public.challenges
FOR UPDATE
TO authenticated
USING (auth.uid() = creator_id)
WITH CHECK (auth.uid() = creator_id);

CREATE POLICY challenges_delete_own
ON public.challenges
FOR DELETE
TO authenticated
USING (auth.uid() = creator_id);

COMMIT;