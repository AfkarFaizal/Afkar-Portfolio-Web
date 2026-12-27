# Mohomad Afkar Portfolio

A responsive portfolio website with a Spring Boot API and a private progress dashboard.
The backend uses Spring Security sessions, MongoDB, and BCrypt password hashing.

## Features

- Public portfolio at `/`
- Administrator sign-in at `/admin.html`
- Authenticated task dashboard at `/dashboard.html`
- Admin-only task management and contact-message review
- MongoDB persistence for administrator accounts, tasks, and contact messages
- CSRF protection for state-changing requests and HttpOnly session cookies

Do not serve this project with a static-only server such as Live Server. The dashboard
depends on the backend for authentication and data.

## Requirements

- Java 21
- Maven
- MongoDB running at `localhost:27017`, or Docker Desktop for the included MongoDB service

## Run on Windows

Use **Command Prompt** from the project root, `D:\Tools\animated-portfolio`.

1. Create the local configuration file if it does not exist, then edit it:

   ```cmd
   if not exist .env copy .env.example .env
   notepad .env
   ```

   Replace the example owner email and password with your own values. Keep `.env`
   private; it is ignored by Git. Never put real credentials in this README or
   `.env.example`.

2. Ensure MongoDB is running. If you use the included Docker service, start Docker
   Desktop and run this from the project root:

   ```cmd
   docker compose up -d mongodb
   ```

   Skip this step if MongoDB is already running on `localhost:27017`.

3. Start the backend from the project root:

   ```cmd
   cd /d D:\Tools\animated-portfolio\backend
   mvn clean spring-boot:run
   ```

   Keep this terminal open while using the app. Stop the server with **Ctrl+C**.

4. Open the site:

   - Portfolio: http://localhost:8080
   - Admin sign-in: http://localhost:8080/admin.html
   - Dashboard: http://localhost:8080/dashboard.html after signing in

If you started MongoDB with Docker, stop it from the project root with
`docker compose down`. This preserves the database volume. `docker compose down -v`
deletes the local MongoDB data.

## Configuration

The application reads `APP_ADMIN_EMAIL`, `APP_ADMIN_PASSWORD`, and `APP_ADMIN_NAME`
from the local `.env` file or the process environment. The configured owner account
is synchronized when the application starts. If multiple admin accounts already
exist, the configured account remains an admin and the other accounts are changed to
regular users; their records are not deleted.

Other settings:

- `MONGODB_URI` defaults to `mongodb://localhost:27017/portfolio`.
- `PORT` defaults to `8080`.
- Set `COOKIE_SECURE=true` when deployed behind HTTPS.

For production, use a network-restricted MongoDB deployment, HTTPS, secret management,
and backups. The included Compose database is intended for local development only.

## Production deployment

- Deploy the repository root to Railway; the root `Dockerfile` builds the Spring Boot
  application and bundles the frontend. Expose port `8080`.
- Configure `MONGODB_URI`, `APP_ADMIN_EMAIL`, `APP_ADMIN_PASSWORD`, `APP_ADMIN_NAME`,
  and `COOKIE_SECURE=true` in Railway service variables. Railway supplies `PORT`.
- Deploy `frontend/` to Vercel with the `Other` framework preset, no build command,
  and `.` as the output directory.
- `frontend/vercel.json` forwards `/api/*` requests to the Railway service. Update its
  destination if the Railway public domain changes.
- Never commit `.env` or production credentials; keep secrets in Railway variables.

## Project layout

```text
.
|-- backend/                Spring Boot API, MongoDB integration, and tests
|-- frontend/
|   |-- assets/             Portfolio images and icons
|   |-- css/                Portfolio and dashboard styles
|   |-- js/
|   |   |-- components/     Portfolio UI components
|   |   |-- core/           Shared API, routing, sanitizing, and theme utilities
|   |   `-- data/           Portfolio content
|   |-- admin.html          Administrator sign-in
|   |-- dashboard.html      Task and message dashboard
|   |-- index.html          Public portfolio
|   `-- resume.html         Resume page
`-- docker-compose.yml      Local MongoDB service
```

The Maven build copies the `frontend/` HTML, CSS, JavaScript, and assets into the
backend's static resources so that the frontend and API share one origin.
"# Portfolio-Web-Afkar" 
