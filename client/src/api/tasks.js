import { request } from './request.js';

export function getTasks({ status, course, page, limit }) {
  const params = new URLSearchParams({ page, limit });
  if (status) params.set('status', status);
  if (course) params.set('course', course);
  return request(`/tasks?${params}`);
}

export const createTask = (task) => request('/tasks', { method: 'POST', body: task });
export const updateTask = (id, changes) => request(`/tasks/${id}`, { method: 'PATCH', body: changes });
export const deleteTask = (id) => request(`/tasks/${id}`, { method: 'DELETE' });