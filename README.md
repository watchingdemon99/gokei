# Smart Indian Meal Planner

A production-shaped full stack application for weekly Indian meal planning, household grocery inventory, AI-generated shopping lists, ingredient intelligence, and notifications.

## Stack

- React, TypeScript, Tailwind CSS, ShadCN-style UI primitives
- React Query and React Hook Form
- Node.js, Express.js, TypeScript
- Prisma and PostgreSQL
- JWT access tokens, refresh token rotation, RBAC middleware
- AI provider abstraction for OpenAI, Qwen, DeepSeek, Ollama, and mock local planning
- Docker Compose for API, web, and PostgreSQL

## Local Development

```bash
npm install
cp .env.example .env
docker compose up postgres -d
npm run db:migrate
npm run db:seed
npm run dev --workspace @smart-meals/api
npm run dev --workspace @smart-meals/web
```

Web: `http://localhost:5173`  
API: `http://localhost:4000`

Use `AI_PROVIDER=mock` for offline development, or set `AI_PROVIDER=openai`, `qwen`, `deepseek`, or `ollama` with the matching environment variables.

## Deployment

1. Provision PostgreSQL and set `DATABASE_URL`.
2. Set strong `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values.
3. Configure an AI provider or local Ollama endpoint.
4. Configure SMTP variables for email notifications.
5. Run `npm run build`.
6. Run `npm run db:deploy --workspace @smart-meals/api`.
7. Start the API with `npm run start --workspace @smart-meals/api`.
8. Serve `apps/web/dist` through Nginx or the included web Docker image.

## Docker

```bash
cp .env.example .env
docker compose up --build
```

## Documentation

See [docs/architecture.md](docs/architecture.md) for the system diagram, ER diagram, API specs, database model summary, and AI contract.
