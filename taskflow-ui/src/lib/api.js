// Use Vite's import.meta.env for environment variables
// Falls back to /api for local development (requires proxy or CORS)
const BASE = import.meta.env.VITE_API_URL || '/api'

async function fetchJson(path, opts = {}) {
  const res = await fetch(`${BASE}${path}`, opts)
  if (!res.ok) {
    const text = await res.text()
    let json = null
    try { json = JSON.parse(text) } catch (e) {}
    const err = new Error('API error')
    err.status = res.status
    err.body = json || text
    throw err
  }
  const contentType = res.headers.get('content-type') || ''
  if (contentType.includes('application/json')) return res.json()
  return res.text()
}

export async function getProjects() {
  return fetchJson('/projects')
}

export async function createProject(payload) {
  return fetchJson('/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
}

export async function getTasks(projectId) {
  const q = projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''
  return fetchJson(`/tasks${q}`)
}

export async function createTask(payload) {
  return fetchJson('/tasks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
}

export async function updateTask(id, payload) {
  return fetchJson(`/tasks/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
}

export async function deleteTask(id) {
  return fetchJson(`/tasks/${id}`, { method: 'DELETE' })
}

export async function getMembers(projectId) {
  const q = projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''
  return fetchJson(`/members${q}`)
}

export async function createMember(payload) {
  return fetchJson('/members', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
}

export async function updateMember(id, payload) {
  return fetchJson(`/members/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
}

export async function deleteMember(id) {
  return fetchJson(`/members/${id}`, { method: 'DELETE' })
}

export default { getProjects, createProject, getTasks, createTask, updateTask, deleteTask, getMembers, createMember, updateMember, deleteMember }
