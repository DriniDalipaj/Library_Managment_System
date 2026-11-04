# Library Management System (Libtech)

Libtech is a web app for managing a personal library. You can create an account, add your books, track what you are reading, and get a book recommendation. Admins can manage all users and books, and use an AI panel to ask questions about the library or generate reading insights.

## Features

- Register, log in, and keep your own library of books
- Add, edit, and delete books, with a status of to-read, reading, or completed
- See simple stats on your dashboard and get an AI book recommendation
- Admin panel to view all books and users, promote users, or delete them
- AI panel for admins to query library data and generate reading insights for a user

## Tech stack

The backend is a Spring Boot API (Java 17) with PostgreSQL, JWT authentication, and OpenAI. The frontend is a React app built with Vite, React Router, and Axios. Locally the API runs on port 8080 and the frontend on 5173.

## How to install

You need Java 17, Node.js, npm, and PostgreSQL.

1. Create a PostgreSQL database named `lms_db_final`.
2. Set these environment variables (or keep the local defaults in `application.properties`):
   - `SPRING_DATASOURCE_URL` (default `jdbc:postgresql://localhost:5432/lms_db_final`)
   - `SPRING_DATASOURCE_USERNAME` (default `postgres`)
   - `SPRING_DATASOURCE_PASSWORD` (default `postgres` — change this if your local password is different)
   - `OPENAI_API_KEY` if you want AI features
3. Install the frontend:

```bash
cd library-frontend-final/lms-frontend
npm install
```

## How to run

Start the backend first, then the frontend.

**Backend** (from `lms-backend-final`):

```bash
./mvnw spring-boot:run
```

On Windows: `mvnw.cmd spring-boot:run`.

**Frontend** (from `library-frontend-final/lms-frontend`):

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

Demo accounts (created on first run):

- User: `drini@library.com` / `drini123`
- Admin: `admin@library.com` / `admin123`

## Deploy (Vercel + Render)

The frontend goes on Vercel. The API and Postgres go on Render. Put only the Vercel URL on your CV.

Secrets stay in the hosting dashboards, not in GitHub.

### 1. Push the project to GitHub

Create a public repo and push this project. Vercel and Render will build from that repo.

### 2. Create Postgres on Render

1. Sign up at [render.com](https://render.com) with GitHub.
2. **New + → Postgres**.
3. Name it `libtech-db`. Pick the free instance if you have it.
4. Create the database and open it.
5. Copy **Internal Database URL**. You will turn this into a JDBC URL in the next step.

If Internal URL looks like:

`postgres://USER:PASSWORD@HOST:5432/DATABASE`

the Spring URL is:

`jdbc:postgresql://HOST:5432/DATABASE`

Use the same USER and PASSWORD as env vars.

### 3. Create the API on Render

1. **New + → Web Service**.
2. Connect the GitHub repo.
3. Settings:
   - **Root Directory:** `lms-backend-final`
   - **Runtime:** Java
   - **Build Command:** `./mvnw clean package -DskipTests`
   - **Start Command:** `java -jar target/lms-backend-final-0.0.1-SNAPSHOT.jar`
4. Add environment variables:

| Key | Value |
|-----|--------|
| `PORT` | `8080` (Render also sets this itself; either is fine) |
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://HOST:5432/DATABASE` from step 2 |
| `SPRING_DATASOURCE_USERNAME` | Postgres user |
| `SPRING_DATASOURCE_PASSWORD` | Postgres password |
| `JWT_SECRET` | a long random string, at least 32 characters |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` for now; you will add the Vercel URL after step 4 |
| `OPENAI_API_KEY` | your OpenAI key (optional, needed for AI features) |
| `JAVA_VERSION` | `17` |

5. Deploy. When it is live, open `https://YOUR-SERVICE.onrender.com/api/health`. You should see `{"status":"ok"}`.

Free Render services go to sleep. The first request after idle can take up to a minute.

### 4. Create the frontend on Vercel

1. Sign up at [vercel.com](https://vercel.com) with GitHub.
2. **Add New → Project** and select this repo.
3. Settings:
   - **Root Directory:** `library-frontend-final/lms-frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Environment variable:
   - `VITE_API_URL` = `https://YOUR-SERVICE.onrender.com/api`
5. Deploy. Copy the Vercel URL, for example `https://libtech.vercel.app`.

### 5. Allow the frontend in CORS

Back in Render → your API → **Environment**:

Set `CORS_ALLOWED_ORIGINS` to:

`https://YOUR-APP.vercel.app,http://localhost:5173`

No trailing slash on the Vercel URL. Save. Render restarts the API.

### 6. Check it

Open the Vercel URL. Log in with a demo account. Add a book. If that works, put the Vercel link on your CV.

If the AI buttons fail, the rest of the app can still work. That usually means `OPENAI_API_KEY` is missing or the key has no credit.

## Live Demo
https://library-managment-system-fawn.vercel.app

Demo login: drini@library.com / drini123
