# Challenge Gallery Design

## User Story 22
View the designed challenge gallery.

## Purpose
Display published challenges available to the authenticated user.

## Component Structure
- Reuse the existing GetChallenges component.
- Reuse and extend the existing ChallengeCard component.
- Use the shared design system and existing category cover images.

## Challenge Card
Each card should display relevant challenge information:
- Challenge name
- Category and tags
- Description and goal
- Duration and dates
- Challenge type

## Layout
- Responsive card grid.
- Right-to-left layout.
- Consistent styling with the existing application.
- Support desktop and mobile screens.

## API Integration
- Coordinate the published challenges API with the backend developer.
- Use the authenticated user access token.
- Display only published challenges available to the user.
- Do not expose private or draft challenges to unauthorized users.

## UI States
- Loading
- Error with retry option
- Empty gallery
- Successful display
- No matching search results

## Acceptance Criteria
- Users can view available published challenges.
- Challenge information is displayed correctly.
- The gallery is responsive.
- Loading, error and empty states are supported.
- Existing My Challenges functionality remains unchanged.