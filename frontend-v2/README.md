# FitTrack AI · Frontend (v2)

Premium React frontend for the FitTrack AI microservices.

**Stack:** React 18 · Vite · TypeScript · Tailwind CSS · shadcn-style components · Framer Motion · Lucide ·
React Router · TanStack Query · Zustand · Axios · Recharts · React Hook Form + Zod · MediaPipe (camera).

## Run
```
npm install
npm run dev
```
Open http://localhost:5173. The backend (gateway 8080, Keycloak 8181) must be running.

## Pages
| Route | Page |
|---|---|
| `/` | Landing page |
| `/app` | Dashboard (today, totals, weekly consistency, chart, latest AI report, recent workouts) |
| `/app/workouts` | History with search, type filter, sorting, pagination, AI report status |
| `/app/workouts/:id` | Workout detail + AI coaching report (polls until ready) |
| `/app/log` | Log workout form (React Hook Form + Zod) |
| `/app/live` | Live Camera: webcam rep counter (squats, push-ups, curls) |
| `/app/coach` | All AI coaching reports |
| `/app/analytics` | Weekly, monthly, type mix, duration and calorie trends |
| `/app/profile`, `/app/settings` | Account info, theme (dark/light), logout |

## Backend endpoints used (through the API Gateway)
- `GET /api/activities`, `GET /api/activities/{id}`, `POST /api/activities`
- `GET /api/recommendations/activity/{activityId}` (polled every 3 s, max 40 tries)
- `GET /api/recommendations/user/{userId}` (userId = Keycloak `sub`)
- `GET /api/users/{id}`

Extra workout fields (name, distance, heart rate, notes, camera reps) are stored in `additionalMetrics`.

## Auth
Keycloak realm `fitness-oauth2`, public client `oauth2-pkce-client`, Authorization Code + PKCE via
`react-oauth2-code-pkce`. No client secret in the browser. Tokens refresh automatically.

## Camera
MediaPipe Pose runs fully in the browser (`public/models/pose_landmarker_lite.task`, engine copied to
`public/mediapipe` by `npm install`). No video is uploaded. A rep is counted when the joint angle goes
past the "down" threshold and back past the "up" threshold.

## Folder structure
```
src/
  api/          types.ts, client.ts (axios), services.ts, hooks.ts (TanStack Query), analytics.ts
  components/   ui/ (button, card, dialog, ...), layout/AppShell, charts, AiReport, LogWorkoutForm
  features/camera/  exercises.ts (angles + rep counter), poseEngine.ts
  lib/          auth.tsx (Keycloak), config.ts, utils.ts, activityTypes.ts
  pages/        Landing, Dashboard, Workouts, WorkoutDetail, LogWorkout, LiveCamera, Coach, Analytics, Profile, Settings
  store/ui.ts   Zustand (theme, sidebar, dialog)
```
