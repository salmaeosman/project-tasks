# Project Task Manager

A full-stack task-management application for authenticated users. It combines a Spring Boot REST API with a React single-page application so users can create projects, manage tasks, and view project progress.

## Project overview

The repository is organized as two applications:

- `project-tasks/` — Java 17 / Spring Boot backend
- `frontend/` — React / Vite frontend

## Key features

- JWT-based login
- Create and list projects for the authenticated user
- Create and list tasks inside a project
- Update task completion status and delete tasks
- Retrieve project-level progress
- Validate incoming API requests and return structured error responses

## Tech stack

| Layer | Technologies |
| --- | --- |
| Backend | Java 17, Spring Boot 3, Spring Web, Spring Security, Spring Data JPA, JWT |
| Frontend | React 19, Vite, React Router, Tailwind CSS |
| Database | MySQL |
| Quality | JUnit, Spring Boot Test, ESLint |

## Architecture

```text
React + Vite client
        │  HTTP / JSON + Bearer JWT
        ▼
Spring Boot REST API
├── Authentication and JWT service
├── Project service
├── Task service
└── JPA repositories
        │
        ▼
      MySQL
```

## Screenshots

No product screenshots are currently committed to this repository.

## Installation and setup

### Prerequisites

- Java 17+
- Maven 3.8+
- Node.js 18+ and npm
- MySQL running locally

### 1. Configure MySQL

The backend defaults to a local database named `project_tasks` and can create it automatically. Update the connection values in `project-tasks/src/main/resources/application.yml` if your local MySQL setup differs.

### 2. Run the backend

```bash
cd project-tasks
mvn spring-boot:run
```

The API starts on `http://localhost:8080`.

Run backend tests with:

```bash
mvn test
```

### 3. Run the frontend

In a second terminal:

```bash
cd frontend
npm ci
npm run dev
```

The frontend is configured to call `http://localhost:8080/api`.

## Environment variables and configuration

The current local defaults are stored in `project-tasks/src/main/resources/application.yml`. For a non-local environment, supply configuration through Spring Boot properties or equivalent environment variables instead of committing credentials.

| Spring property | Common environment variable | Purpose |
| --- | --- | --- |
| `spring.datasource.url` | `SPRING_DATASOURCE_URL` | MySQL JDBC URL |
| `spring.datasource.username` | `SPRING_DATASOURCE_USERNAME` | Database user |
| `spring.datasource.password` | `SPRING_DATASOURCE_PASSWORD` | Database password |
| `app.jwt.secret` | `APP_JWT_SECRET` | JWT signing secret |

Use a unique, securely managed JWT secret outside local development.

## API documentation

All routes are prefixed with `/api`.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/auth/login` | Authenticate and receive a JWT response |
| `GET` | `/projects` | List the current user's projects |
| `POST` | `/projects` | Create a project |
| `GET` | `/projects/{projectId}` | Retrieve a project |
| `GET` | `/projects/{projectId}/progress` | Retrieve project progress |
| `GET` | `/projects/{projectId}/tasks` | List project tasks |
| `POST` | `/projects/{projectId}/tasks` | Create a task |
| `PATCH` | `/projects/{projectId}/tasks/{taskId}` | Update a task's completion status |
| `DELETE` | `/projects/{projectId}/tasks/{taskId}` | Delete a task |

Except for login, the API routes require a valid `Authorization: Bearer <token>` header.

## Future improvements

- Add Docker Compose for repeatable API and MySQL setup
- Add frontend tests and end-to-end coverage for the main task flows
- Add pagination, filtering, and task due-date support
