import axios from 'axios'

const BASE = `https://${process.env.TALENTLMS_DOMAIN}/api/v1`
const KEY = process.env.TALENTLMS_API_KEY!
const COURSE_ID = process.env.TALENTLMS_COURSE_ID!

const api = axios.create({
  baseURL: BASE,
  auth: { username: KEY, password: '' },
})

export interface TLMSUser {
  id: string
  login: string
  first_name: string
  last_name: string
  email: string
  last_updated: string
  courses?: TLMSUserCourse[]
}

export interface TLMSUserCourse {
  id: string
  name: string
  role: string
  completion_percentage: number
  completed_on: string | null
  enrolled_on: string
  last_accessed_unit_url: string
}

export interface TLMSCourseUser {
  id: string
  login: string
  first_name: string
  last_name: string
  email: string
  completion_percentage: number
  completed_on: string | null
  enrolled_on: string
  last_accessed_unit_url: string
  role: string
}

export async function getCourseUsers(): Promise<TLMSCourseUser[]> {
  const res = await api.get(`/courses/id:${COURSE_ID}/users`)
  return res.data
}

export async function getUserWithCourses(userId: string): Promise<TLMSUser> {
  const res = await api.get(`/users/id:${userId}`)
  return res.data
}

export async function getAllUsers(): Promise<TLMSUser[]> {
  const res = await api.get('/users')
  return res.data
}

export async function getCourseDetails() {
  const res = await api.get(`/courses/id:${COURSE_ID}`)
  return res.data
}
