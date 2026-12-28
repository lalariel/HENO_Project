
# Challenge Tasks Database Design

## Work Item
AB#97 - Task database design
User Story #4 - Manual task plan creation

## Table: challenge_tasks

| Column | Type | Constraints |
|---|---|---|
| id | UUID | Primary Key |
| challenge_id | UUID | Foreign Key, NOT NULL |
| title | TEXT | NOT NULL, non-empty |
| description | TEXT | Optional |
| day_number | INTEGER | Optional, positive |
| week_number | INTEGER | Optional, positive |
| frequency | TEXT | once, daily, weekly |
| measurement_unit | TEXT | Optional |
| target_value | NUMERIC | Optional, non-negative |
| created_at | TIMESTAMPTZ | NOT NULL, DEFAULT NOW() |

## Relationships

- One challenge can contain multiple tasks.
- Each task belongs to exactly one challenge.
- challenge_id references public.challenges(id).
- Create an index on challenge_id.

## Validation

- Exactly one of day_number and week_number must be set.
- A task must be scheduled within the challenge duration.
- The title cannot be empty.
- Frequency must be once, daily or weekly.
- A numeric target requires a measurement unit.

## Authorization

- Only the challenge creator can manage its draft tasks.
- Ownership is determined through challenges.creator_id.
- Task ownership must not be supplied by the client.
- Enable Row Level Security.

## Future Progress Tracking

A separate task_progress table will track individual
participant performance.

Proposed fields:
- id: UUID, Primary Key
- task_id: UUID, Foreign Key
- user_id: UUID, Foreign Key to auth.users
- occurrence_day: INTEGER
- completed: BOOLEAN
- actual_value: NUMERIC

Each task, user and occurrence must be unique.
Participant access must be validated before recording progress.

## Scheduling

Tasks can be assigned to a specific day or week.
Recurring occurrences are generated within the challenge duration.
Their dates can be calculated from the challenge start date.
Day and week numbers are one-based.
