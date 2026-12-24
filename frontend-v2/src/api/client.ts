import axios, { AxiosError } from 'axios'
import { config } from '@/lib/config'

/** Every request goes through the API Gateway. */
export const http = axios.create({ baseURL: config.apiUrl, timeout: 15000 })

let currentToken: string | null = null
let onUnauthorized: (() => void) | null = null

export function setAuthToken(token: string | null) { currentToken = token }
export function setUnauthorizedHandler(fn: () => void) { onUnauthorized = fn }

http.interceptors.request.use((req) => {
  if (currentToken) req.headers.Authorization = `Bearer ${currentToken}`
  return req
})

export class ApiError extends Error {
  constructor(message: string, public status?: number) { super(message) }
}

http.interceptors.response.use(
  (res) => res,
  (err: AxiosError) => {
    const status = err.response?.status
    if (status === 401) onUnauthorized?.()
    let message = 'Something went wrong. Please try again.'
    if (err.code === 'ECONNABORTED') message = 'The server took too long to respond.'
    else if (!err.response) message = 'Cannot reach the API Gateway on port 8080. Are the services running?'
    else if (status === 401) message = 'Your session has expired. Please log in again.'
    else if (status === 404) message = 'Not found.'
    else if (status && status >= 500) message = 'A backend service had an error.'
    return Promise.reject(new ApiError(message, status))
  },
)
