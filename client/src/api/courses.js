import { request } from './request.js';

export const getCourses = () => request('/courses');
export const getCourse = (id) => request(`/courses/${encodeURIComponent(id)}`);
export const createCourse = (course) => request('/courses', { method: 'POST', body: course });
export const deleteCourse = (id) => request(`/courses/${id}`, { method: 'DELETE' });