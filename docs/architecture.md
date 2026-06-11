# Smart Indian Meal Planner Architecture

## System Architecture Diagram

```mermaid
flowchart LR
  User[Household User] --> Web[React + TypeScript Web App]
  Web --> API[Express REST API]
  API --> Auth[JWT Auth + RBAC]
  API --> Meal[Meal Plan Service]
  API --> Inventory[Inventory Service]
  API --> Shopping[Shopping Service]
  API --> Notify[Notification Service]
  Meal --> AI[AI Provider Abstraction]
  AI --> OpenAI[OpenAI API]
  AI --> Qwen[Qwen API]
  AI --> DeepSeek[DeepSeek API]
  AI --> Ollama[Local Ollama]
  API --> Postgres[(PostgreSQL)]
  Notify --> Email[SMTP Email]
```

## Database ER Diagram

```mermaid
erDiagram
  USERS ||--o| HOUSEHOLDS : owns
  USERS ||--o{ REFRESH_TOKENS : has
  HOUSEHOLDS ||--o{ INVENTORY : tracks
  INGREDIENTS ||--o{ INVENTORY : stocked_as
  INGREDIENTS ||--o{ MEAL_INGREDIENTS : used_by
  MEALS ||--o{ MEAL_INGREDIENTS : contains
  HOUSEHOLDS ||--o{ MEAL_PLANS : plans
  MEALS ||--o{ MEAL_PLANS : lunch
  MEALS ||--o{ MEAL_PLANS : dinner
  HOUSEHOLDS ||--o{ SHOPPING_LISTS : creates
  SHOPPING_LISTS ||--o{ SHOPPING_LIST_ITEMS : contains
  HOUSEHOLDS ||--o{ NOTIFICATIONS : receives
```

## Folder Structure

```text
apps/api      Express, Prisma, service/repository/controller layers
apps/web      React, Tailwind, React Query, React Hook Form UI
packages/shared  Shared Zod schemas and TypeScript contracts
docs          Architecture, ERD, API and deployment documentation
```

## API Specifications

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| POST | `/auth/register` | No | Create user, household, access token, refresh token |
| POST | `/auth/login` | No | Authenticate and issue tokens |
| POST | `/auth/refresh` | No | Rotate refresh token |
| GET | `/inventory` | Yes | List household inventory |
| POST | `/inventory` | Yes | Add ingredient quantity and expiry |
| PUT | `/inventory/:id` | Yes | Update inventory item |
| DELETE | `/inventory/:id` | Yes | Remove inventory item |
| GET | `/meal-plans` | Yes | List saved plans |
| POST | `/meal-plans/generate` | Yes | Generate AI weekly plan, shopping list, alerts |
| GET | `/shopping-list` | Yes | Get latest household shopping list |
| GET | `/notifications` | Yes | List in-app notifications |

## AI Contract

All AI providers normalize to:

```json
{
  "mealPlan": [],
  "groceryList": [],
  "missingIngredients": [],
  "specialIngredients": [],
  "notifications": []
}
```
