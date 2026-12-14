import { useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';

const empty = { title: '', course: '', dueDate: '' };

export default function TaskForm({ courses = [], fixedCourse, onCreate }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    const task = { title: form.title };
    const course = fixedCourse ?? form.course;
    if (course) task.course = course;
    if (form.dueDate) task.dueDate = form.dueDate;

    try {
      await onCreate(task);
      setForm(empty);
    } catch (err) {
      setError(err);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <input name="title" placeholder="Task title" value={form.title} onChange={handleChange} />
        {!fixedCourse && (
          <select name="course" value={form.course} onChange={handleChange}>
            <option value="">Choose a course</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>{course.code}</option>
            ))}
          </select>
        )}
        <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
        <button type="submit">Add task</button>
      </form>
      <ErrorMessage error={error} />
    </>
  );
}