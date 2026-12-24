import { useContext } from 'react'
import { AuthContext } from 'react-oauth2-code-pkce'
import { Routes, Route, Navigate } from 'react-router-dom'
import { setToken } from './api'
import ActivitiesPage from './pages/ActivitiesPage'
import ActivityDetailPage from './pages/ActivityDetailPage'

export default function App() {
  const { token, tokenData, logIn, logOut } = useContext(AuthContext)

  if (!token) {
    return (
      <div className="login">
        <h1>🏃 FitTrack AI</h1>
        <p>Track your workouts and get AI coaching tips.</p>
        <button onClick={() => logIn()}>Log in with Keycloak</button>
      </div>
    )
  }

  setToken(token)

  return (
    <div className="container">
      <header>
        <h2>🏃 FitTrack AI</h2>
        <div>
          <span className="muted">Hi, {tokenData?.given_name || tokenData?.preferred_username}</span>
          <button className="secondary" onClick={() => logOut()}>Log out</button>
        </div>
      </header>
      <Routes>
        <Route path="/activities" element={<ActivitiesPage />} />
        <Route path="/activities/:id" element={<ActivityDetailPage />} />
        <Route path="*" element={<Navigate to="/activities" replace />} />
      </Routes>
    </div>
  )
}
