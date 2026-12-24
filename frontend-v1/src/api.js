import axios from 'axios'

// All requests go through the API Gateway (port 8080)
const api = axios.create({ baseURL: 'http://localhost:8080/api' })

// Attach the login token to every request
export function setToken(token) {
  api.defaults.headers.common['Authorization'] = `Bearer ${token}`
}

export const getActivities = () => api.get('/activities')
export const getActivity = (id) => api.get(`/activities/${id}`)
export const addActivity = (activity) => api.post('/activities', activity)
export const getRecommendation = (activityId) => api.get(`/recommendations/activity/${activityId}`)
