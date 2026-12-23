# Challenge Database Design

## US 3 – Task 68

### Table: public.challenges

| Column | Data Type | Constraints |
|---|---|---|
| id | UUID | Primary Key |
| creator_id | UUID | Foreign Key → auth.users(id) |
| name | TEXT | Required |
| description | TEXT | Required |
| goal | TEXT | Required |
| category | TEXT | Required |
| duration_days | INTEGER | Required, positive |
| task_frequency | TEXT | Optional |
| start_date | DATE | Optional |
| end_date | DATE | Optional |
| tags | TEXT[] | Default empty array |
| challenge_type | TEXT | private, group, public |
| min_participants | INTEGER | Optional, positive |
| max_participants | INTEGER | Optional, positive |
| status | TEXT | Default: draft |
| created_at | TIMESTAMPTZ | Default: now() |

## Relationships

One user can create multiple challenges.

Each new challenge belongs to one authenticated user.

## Validation Rules

- Required text fields must not be empty.
- Challenge duration must be positive.
- End date must not precede start date.
- Maximum participants must not be less than minimum participants.
- The creator ID must be obtained from the authenticated user.
- New challenges must be created with draft status.

## Security

- Enable Row Level Security.
- Prevent unauthenticated challenge creation.
- Enforce ownership and access permissions.
- Validate authentication and authorization in the backend.

## Migration Strategy

- Extend the existing challenges table.
- Preserve all existing records.
- Resolve ownership and missing required fields for legacy records before enforcing mandatory database constraints.
- Coordinate the API schema with the frontend developer.