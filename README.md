# FitTrack AI: Fitness microservices project

A fitness tracker built with **Spring Boot microservices**, **Keycloak login**, **RabbitMQ** and **Gemini AI**.
You log a workout, and an AI coach gives you tips about it.

## How it fits together

```
React (5173) ──login──► Keycloak (8181)
     │
     └── token ──► API Gateway (8080) ──► user-service (8081)      → PostgreSQL
                         │            ──► activity-service (8082)  → MongoDB ──► RabbitMQ
                         │            ──► ai-service (8083)        → MongoDB ◄── RabbitMQ + Gemini
                         ▼
     Eureka (8761) = phone book      Config Server (8888) = all settings
```

| Folder | What it does | Port |
|---|---|---|
| `eureka` | Service registry: services find each other by name | 8761 |
| `configserver` | Holds every service's settings in `src/main/resources/config/` | 8888 |
| `gateway` | Single front door. Checks the Keycloak login, adds `X-User-ID`, creates the user on first login | 8080 |
| `userservice` | Users (PostgreSQL) | 8081 |
| `activityservice` | Workouts (MongoDB). Checks the user exists, then sends the workout to RabbitMQ | 8082 |
| `aiservice` | Listens to RabbitMQ, asks Gemini for tips, saves them (MongoDB) | 8083 |
| `frontend-v2` | New React website (TypeScript, Live Camera) | 5173 |
| `frontend-v1` | Old simple React website | 5173 |

---

## One-time setup

1. Unzip this into `C:\Users\gvrak\fitness-app-full` (a **new** folder, so your own work stays safe).
2. Install **Node.js** if you don't have it (you do, from DocuMind).
3. Get a **Gemini API key** (the same one as DocuMind is fine).

## Every time you run it

Open **Docker Desktop** first, then use 4 steps in PowerShell:

**1. Databases + RabbitMQ + Keycloak**
```
cd C:\Users\gvrak\fitness-app-full
docker start fitness-postgres fitness-mongo
docker compose up -d
```
(The first time, Docker downloads RabbitMQ and Keycloak, which takes a few minutes.)

**2. All backend services** (opens 6 windows, one per service)
```
Set-ExecutionPolicy -Scope Process Bypass
.\start-all.ps1
```
Paste your Gemini key when asked. Wait about 1 minute, then open http://localhost:8761. You should see **5 services** listed.

**3. Frontend** (new terminal)
```
cd C:\Users\gvrak\fitness-app-full\frontend-v2
npm install
npm run dev
```
(`npm install` is only needed the first time.)

**4. Use it**: open http://localhost:5173, click **Log in with Keycloak**, and log in with
- username: `akshay`
- password: `akshay123`

Add a workout, click it, and after a few seconds the **AI coach** tips appear.

## Stop everything
- Close the 6 service windows (or press Ctrl+C in each)
- `docker compose stop`
- `docker stop fitness-postgres fitness-mongo`

## Useful dashboards
- Eureka: http://localhost:8761
- RabbitMQ: http://localhost:15672 (guest / guest)
- Keycloak admin: http://localhost:8181 (admin / admin), realm **fitness-oauth2**

## Common problems
| Problem | Fix |
|---|---|
| A service says "Could not locate PropertySource" / config error | Config Server wasn't running yet. Start `configserver` first, then restart that service |
| `'powershell' is not recognized` | Run `$env:Path += ";C:\Windows\System32\WindowsPowerShell\v1.0"` first |
| `Port 8081 already in use` | Your old userservice or activityservice is still running. Close it |
| Login page says "Invalid redirect uri" | The frontend must run on port 5173 |
| AI tip says "Could not get an AI analysis" | Gemini key missing or Gemini is busy. The app still works and uses a default tip |
| 401 Unauthorized when calling port 8080 directly | Normal! The gateway needs a login token. Use the website |

## Interview summary (say this!)
"I built a microservices fitness app. Users log in through **Keycloak** with OAuth2 + PKCE. The **API Gateway** validates the JWT, creates the user on first login and forwards requests to services found through **Eureka**. Settings live in a **Config Server**. When a workout is saved, the activity service publishes it to **RabbitMQ**; the AI service consumes it asynchronously, calls **Gemini** and stores a recommendation. Users are in **PostgreSQL**, workouts and recommendations are in **MongoDB**, because each service owns its database."
