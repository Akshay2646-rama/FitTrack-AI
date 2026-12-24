import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from 'react-oauth2-code-pkce'
import { authConfig } from './authConfig'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <AuthProvider authConfig={authConfig}>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </AuthProvider>
)
