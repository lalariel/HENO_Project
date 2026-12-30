# AB#105 — Manual task plan verification

Use a development Supabase project with all migrations including
202612300002_manual_task_plan_atomic_save.sql applied. Rebuild the API.
Never test with production data. Use a designated test account.

## Automated checks

From frontend: `npm run build` and `node --experimental-strip-types --test tests/manualTaskPlan.test.mjs` (Node 22.12+).
From backend (dependencies installed): `python -m unittest discover -s tests -v`.
The HTTP tests mock Supabase; they do not prove database rollback or live RLS.

## Browser acceptance test

1. Sign in. Open Create Challenge; fill all required challenge data, duration 14.
2. Open task-plan section. Add daily execution task from start; add quantitative
   task with 10 pages, 3 times per week from week 2; add a third task twice over
   the challenge starting day 13. Ensure the list shows three tasks.
3. Edit the first title, delete the third task, confirm deletion and re-add it.
   Verify an unfinished edit blocks Save Draft; finish or cancel it.
4. Try empty title, missing quantitative unit, 8 times weekly, and 3 times
   over challenge from day 13. Verify rejection. Reduce challenge duration
   below the scheduled task start and verify Save Draft is blocked; restore 14.
5. Open Preview; verify start-day ordering, targets, frequencies and counts.
   Close Preview and confirm tasks are preserved.
6. Save Draft; inspect Network POST /challenges: one request, tasks array,
   server response 201 with three task IDs and the same challenge ID.
   Confirm draft preview contains all tasks; verify rows in challenge_tasks
   in the development database and that status is draft.
7. Verify publish is disabled before approval. Check approval, publish, verify
   successful response and published status in the database. Confirm no second
   publish is permitted.
8. With a second test account, GET /challenges/{id}/tasks must return 403.
9. With API unavailable, attempt save on a separate test draft; confirm error
   feedback and preservation of form and tasks. Restore API before retrying.
10. Save a draft with zero tasks: allowed; publication remains disabled.
11. Resize desktop/mobile and collapse sidebar; verify preview fits outer card.

Record actual results (PASS/FAIL) in the work item after execution. This checklist
is not evidence that live tests have already been run.
