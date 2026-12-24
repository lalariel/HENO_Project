BEGIN;

-- Remove the challenge deletion RLS policy.
DROP POLICY IF EXISTS challenges_delete_own
ON public.challenges;

-- Remove direct deletion privileges from application users.
REVOKE DELETE ON TABLE public.challenges
FROM authenticated;

REVOKE DELETE ON TABLE public.challenges
FROM anon;

REVOKE DELETE ON TABLE public.challenges
FROM PUBLIC;

COMMIT;