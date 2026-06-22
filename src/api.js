// src/api.js
// Centralized fetch helpers that talk to the Express backend.
// Change API_BASE if your backend runs on a different host/port.
const API_BASE = 'http://localhost:5000/api';

async function handle(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

// Backend returns snake_case (due_date). Frontend components expect camelCase (dueDate).
function normalize(a) {
  if (!a) return a;
  return { ...a, dueDate: a.due_date, createdAt: a.created_at };
}
function normalizeList(list) { return list.map(normalize); }

export const api = {
  // Subjects
  getSubjects: () => fetch(`${API_BASE}/subjects`).then(handle),
  addSubject: (name) =>
    fetch(`${API_BASE}/subjects`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    }).then(handle),

  // Assignments
  getAssignments: (subject) => {
    const url = subject && subject !== 'All'
      ? `${API_BASE}/assignments?subject=${encodeURIComponent(subject)}`
      : `${API_BASE}/assignments`;
    return fetch(url).then(handle).then(normalizeList);
  },
  getStats: () => fetch(`${API_BASE}/assignments/stats`).then(handle),
  addAssignment: (payload) =>
    fetch(`${API_BASE}/assignments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(handle).then(normalize),
  updateAssignment: (id, payload) =>
    fetch(`${API_BASE}/assignments/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then(handle).then(normalize),
  updateStatus: (id, status) =>
    fetch(`${API_BASE}/assignments/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    }).then(handle).then(normalize),
  deleteAssignment: (id) =>
    fetch(`${API_BASE}/assignments/${id}`, { method: 'DELETE' }).then(handle),
};
