# NagaEd Hurdle Task

**Name:** Satyam Maurya  
**Email:** mauryasatyam138@gmail.com  
**GitHub:** https://github.com/satyammaurya1

Small full-stack registration and authentication feature using React, Node.js/Express, FastAPI, MySQL, and Docker Compose.

## Architecture

- React frontend: `http://localhost:3000`
- Node.js API: `http://localhost:4000`
- FastAPI AI service: `http://localhost:8000`
- FastAPI Swagger UI: `http://localhost:8000/docs`
- MySQL is private to the Compose network.

See [architecture-diagram.pdf](architecture-diagram.pdf) for the one-page architecture diagram and [docs/architecture-diagram.mmd](docs/architecture-diagram.mmd) for its source.

## Run With Docker

1. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

2. Edit `.env` and set:

   - `JWT_SECRET` to a long random value
   - `GROQ_API_KEY` to your Groq key from `console.groq.com`

3. Start the stack:

   ```bash
   docker compose up --build
   ```

4. Open the frontend at `http://localhost:3000`.

The frontend proxies `/api/*` to the Node.js API and `/ai/*` to the FastAPI service by container service name.

## API Endpoints

### Node.js API

- `POST /api/register`
  - Body: `{ "username": "sara", "email": "sara@example.com", "password": "password123", "address": "Kohima" }`
- `POST /api/login`
  - Body: `{ "email": "sara@example.com", "password": "password123" }`
  - Returns a signed JWT and the logged-in user.
- `GET /api/users/:id`
  - Requires `Authorization: Bearer <token>`
  - Returns the user without password data.

### FastAPI AI Service

- `POST /api/suggest-username`
  - Body: `{ "interests": ["music", "science", "teaching"] }`
  - Returns: `{ "suggestions": ["name1", "name2", "name3"] }`

## Local Development

Backend:

```bash
cd backend
npm install
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

AI service:

```bash
cd ai-service
python -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

For local development, run MySQL separately or use `docker compose up db`.

## Security Notes

- Passwords are hashed with bcrypt before storage.
- JWT secrets and database credentials are loaded from environment variables.
- The API returns a consistent error shape and never returns password hashes.
- Database access uses parameterized queries via `mysql2`.
