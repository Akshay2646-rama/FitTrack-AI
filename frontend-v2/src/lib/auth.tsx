import { createContext, useContext, useEffect, useMemo, type ReactNode } from 'react'
import { AuthContext as PkceContext, AuthProvider as PkceProvider, type TAuthConfig } from 'react-oauth2-code-pkce'
import { useQueryClient } from '@tanstack/react-query'
import { config } from './config'
import { setAuthToken, setUnauthorizedHandler } from '@/api/client'

/**
 * Keycloak login with OAuth2 Authorization Code Flow + PKCE.
 * Realm "fitness-oauth2", public client "oauth2-pkce-client" (no client secret in the browser).
 * The library swaps the code for tokens, stores them, and refreshes the access token
 * with the refresh token before it expires.
 */
const RETURN_KEY = 'fittrack.returnTo'

const pkceConfig: TAuthConfig = {
  clientId: config.clientId,
  authorizationEndpoint: `${config.keycloakUrl}/protocol/openid-connect/auth`,
  tokenEndpoint: `${config.keycloakUrl}/protocol/openid-connect/token`,
  logoutEndpoint: `${config.keycloakUrl}/protocol/openid-connect/logout`,
  redirectUri: window.location.origin,
  logoutRedirect: window.location.origin,
  scope: 'openid profile email', // no offline_access: the Keycloak client doesn't allow it
  autoLogin: false,
  decodeToken: true,
  storage: 'local',
  refreshTokenExpiryStrategy: 'renewable',
  onRefreshTokenExpire: (event) => event.logIn(),
}

export interface AuthState {
  isAuthenticated: boolean
  loginInProgress: boolean
  error: string | null
  token: string | null
  userId: string | null
  name: string
  firstName: string
  email: string
  login: (returnTo?: string) => void
  logout: () => void
}

const Ctx = createContext<AuthState | null>(null)

function Bridge({ children }: { children: ReactNode }) {
  const pkce = useContext(PkceContext)
  const qc = useQueryClient()
  const token = pkce.token || null

  // Keep the axios client in sync with the current access token
  setAuthToken(token)
  useEffect(() => { setUnauthorizedHandler(() => pkce.refreshAccessToken()) }, [pkce])

  const value = useMemo<AuthState>(() => {
    const t = pkce.tokenData ?? {}
    const first = (t.given_name as string) || (t.preferred_username as string) || 'Athlete'
    return {
      isAuthenticated: !!token,
      loginInProgress: pkce.loginInProgress,
      error: pkce.error,
      token,
      userId: (t.sub as string) ?? null,
      firstName: first,
      name: (t.name as string) || first,
      email: (t.email as string) || '',
      login: (returnTo = '/app') => {
        sessionStorage.setItem(RETURN_KEY, returnTo)
        pkce.logIn()
      },
      logout: () => {
        qc.clear()
        pkce.logOut()
      },
    }
  }, [pkce, token, qc])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <PkceProvider authConfig={pkceConfig}>
      <Bridge>{children}</Bridge>
    </PkceProvider>
  )
}

export function useAuth() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}

/** Where to go right after the Keycloak redirect comes back (read once). */
export function takeReturnTo(): string | null {
  const v = sessionStorage.getItem(RETURN_KEY)
  if (v) sessionStorage.removeItem(RETURN_KEY)
  return v
}
