# Node.js Auth API

Express API for registration, login, and protected user lookup.

## Setup

```bash
npm install
cp ../.env.example ../.env
npm run dev
```

The API expects MySQL connection values and `JWT_SECRET` in the environment. With Docker Compose, these are loaded from the root `.env` file.

## Endpoints

- `POST /api/register`
- `POST /api/login`
- `GET /api/users/:id` with `Authorization: Bearer <token>`

Errors use this shape:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body",
    "details": []
  }
}
```
