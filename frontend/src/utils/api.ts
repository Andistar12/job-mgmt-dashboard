import axios from 'axios'
import { API_URL } from './constants'


const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const jobApi = {
  list: (params?: {
    page?: number
    limit?: number
    status?: string
    search?: string
    sort?: string
    order?: string
  }) =>
    api.get('/jobs/', { params }),
  create: (name: string) => api.post('/jobs/', { name }),
  update: (id: number, status: string) =>
    api.patch(`/jobs/${id}/`, { status_type: status }),
  delete: (id: number) => api.delete(`/jobs/${id}/delete/`),
  details: (id: number) => api.get(`/jobs/${id}/`),
}
