import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { getCourse } from '../api/courses.js';
import { useTasks } from '../hooks/useTasks.js';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Pagination from '../components/Pagination.jsx';
import TaskForm from '../components/TaskForm.jsx';
import TaskList from '../components/TaskList.jsx';

function CourseView({ id }) {
  const [course, setCourse] = useState(null);
  const [error, setError] = useState(null);
  const tasks = useTasks({ course: id });

  useEffect(() => {
    getCourse(id).then(setCourse).catch(setError);
  }, [id]);

  if (error) {
    return (
      <>
        <ErrorMessage error={error} />
        <Link to="/">Back to tasks</Link>
      </>
    );
  }
  if (!course) return <p>Loading...</p>;

  return (
    <>
      <Link to="/">Back to tasks</Link>
      <h2>{course.code} - {course.name}</h2>
      <TaskForm fixedCourse={course.id} onCreate={tasks.add} />
      <ErrorMessage error={tasks.error} />
      {tasks.loading ? (
        <p>Loading...</p>
      ) : (
        <TaskList tasks={tasks.items} onStatusChange={tasks.changeStatus} onDelete={tasks.remove} />
      )}
      <Pagination page={tasks.page} limit={tasks.limit} total={tasks.total} onChange={tasks.setPage} />
    </>
  );
}

export default function CoursePage() {
  const { id } = useParams();
  return <CourseView key={id} id={id} />;
}