import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { createCourse, deleteCourse, getCourses } from '../api/courses.js';
import { useTasks } from '../hooks/useTasks.js';
import CourseForm from '../components/CourseForm.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Pagination from '../components/Pagination.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskList from '../components/TaskList.jsx';

export default function TasksPage() {
  const [courses, setCourses] = useState([]);
  const [courseError, setCourseError] = useState(null);
  const [filters, setFilters] = useState({ status: '', course: '' });
  const tasks = useTasks(filters);

  useEffect(() => {
    getCourses().then(setCourses).catch(setCourseError);
  }, []);

  function changeFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
    tasks.setPage(1);
  }

  async function addCourse(course) {
    const created = await createCourse(course);
    setCourses((current) => [...current, created]);
  }

  async function removeCourse(id) {
    setCourseError(null);
    try {
      await deleteCourse(id);
      setCourses((current) => current.filter((course) => course.id !== id));
      if (filters.course === id) {
        setFilters((current) => ({ ...current, course: '' }));
      }
    } catch (err) {
      setCourseError(err);
    }
  }

  return (
    <>
      <section>
        <h2>Courses</h2>
        <CourseForm onCreate={addCourse} />
        <ErrorMessage error={courseError} />
        <ul>
          {courses.map((course) => (
            <li key={course.id}>
              <Link to={`/courses/${course.id}`}>{course.code} - {course.name}</Link>
              <button onClick={() => removeCourse(course.id)}>Delete</button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Tasks</h2>
        <TaskForm courses={courses} onCreate={tasks.add} />

        <div className="row">
          <select name="status" value={filters.status} onChange={changeFilter}>
            <option value="">All statuses</option>
            <option value="todo">todo</option>
            <option value="doing">doing</option>
            <option value="done">done</option>
          </select>
          <select name="course" value={filters.course} onChange={changeFilter}>
            <option value="">All courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>{course.code}</option>
            ))}
          </select>
        </div>

        <ErrorMessage error={tasks.error} />
        {tasks.loading ? (
          <p>Loading...</p>
        ) : (
          <TaskList tasks={tasks.items} onStatusChange={tasks.changeStatus} onDelete={tasks.remove} />
        )}
        <Pagination page={tasks.page} limit={tasks.limit} total={tasks.total} onChange={tasks.setPage} />
      </section>
    </>
  );
}