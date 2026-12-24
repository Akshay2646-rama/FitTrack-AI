const env = import.meta.env

export const config = {
  apiUrl: env.VITE_API_URL ?? 'http://localhost:8080/api',
  keycloakUrl: env.VITE_KEYCLOAK_URL ?? 'http://localhost:8181/realms/fitness-oauth2',
  clientId: env.VITE_KEYCLOAK_CLIENT_ID ?? 'oauth2-pkce-client',
}
