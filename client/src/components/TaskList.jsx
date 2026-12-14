import { Link } from 'react-router';

export default function TaskList({ tasks, onStatusChange, onDelete }) {
  if (tasks.length === 0) return <p>No tasks.</p>;

  return (
    <ul>
      {tasks.map((task) => (
        <li key={task.id}>
          <span>
            {task.title}
            {task.course && (
              <> · <Link to={`/courses/${task.course.id}`}>{task.course.code}</Link></>
            )}
            {task.dueDate && <> · due {task.dueDate.slice(0, 10)}</>}
          </span>
          <span className="row">
            <select value={task.status} onChange={(e) => onStatusChange(task.id, e.target.value)}>
              <option value="todo">todo</option>
              <option value="doing">doing</option>
              <option value="done">done</option>
            </select>
            <button onClick={() => onDelete(task.id)}>Delete</button>
          </span>
        </li>
      ))}
    </ul>
  );
}