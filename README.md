# IntelliCRM

An intelligent CRM for service-based SMEs. It brings customers, leads and sales tasks together in one place, and uses AI to support follow-up.

Academic project, defended in June 2026.

## Features

- Account, contact and lead management
- Sales pipeline tracking
- Interaction history and task management
- Dashboard and analytics
- User management with JWT authentication
- AI assistant: email drafting, lead summaries, priority suggestions

## Preview

![Dashboard](docs/dashboard.png)
![Pipeline](docs/pipeline.png)
![AI assistant](docs/ai-assistant.png)

## Tech stack

| Layer    | Tools                                                            |
| -------- | ---------------------------------------------------------------- |
| Backend  | Java 21, Spring Boot 3.5, Spring Security (JWT), Spring Data JPA |
| Database | MySQL                                                            |
| Frontend | React, TypeScript, Vite                                          |
| AI       | Groq API (openai/gpt-oss-120b)                                             |

## Project structure

```
crm-backend/    REST API (controller, service, repository, model, dto, security)
crm-frontend/   Web interface
```

## Getting started

**Prerequisites:** JDK 21 or later, Node.js, MySQL, and a [Groq](https://console.groq.com) API key.

### 1. Database

```sql
CREATE DATABASE crm_db;
CREATE USER 'crm_user'@'localhost' IDENTIFIED BY 'your_password';
GRANT ALL PRIVILEGES ON crm_db.* TO 'crm_user'@'localhost';
```

### 2. Environment variables

Create the file `crm-backend/.env`:

```
DB_PASSWORD='your_password'
JWT_SECRET='a_long_random_string'
GROQ_API_KEY='your_groq_key'
```

### 3. Backend (macOS / Linux)

```bash
cd crm-backend
set -a; source .env; set +a;
./mvnw spring-boot:run
```

The API runs on `http://localhost:8080`.

### 4. Frontend

In a second terminal:

```bash
cd crm-frontend
npm install
npm run dev
```

### 5. Create the first account

With the backend running and an empty database:

```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@example.com","password":"choose_a_password","role":"ADMIN"}'
```

Then sign in with these credentials. This first account is the administrator. Public registration is closed once it exists.

## Author

Developed by **Allan Mikele**.

[GitHub](https://github.com/MkPegasus) · [LinkedIn](https://linkedin.com/in/allan-mikele)
