import { useEffect, useState } from 'react';
import { createTask, deleteTask, getTasks, updateTask } from '../api/tasks.js';

const LIMIT = 5;

export function useTasks({ status = '', course = '' }) {
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let ignore = false;
    setLoading(true);

    getTasks({ status, course, page, limit: LIMIT })
      .then((result) => {
        if (ignore) return;
        // The last item of the last page was deleted: go one page back
        if (result.items.length === 0 && page > 1) {
          setPage(page - 1);
          return;
        }
        setData(result);
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (ignore) return;
        setError(err);
        setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [status, course, page, version]);

  const reload = () => setVersion((v) => v + 1);

  async function add(task) {
    await createTask(task); // errors are shown by the form
    setPage(1);
    reload();
  }

  async function changeStatus(id, newStatus) {
    try {
      const updated = await updateTask(id, { status: newStatus });
      setData((current) => ({
        ...current,
        items: current.items.map((task) => (task.id === id ? updated : task)),
      }));
      reload();
    } catch (err) {
      setError(err);
    }
  }

  async function remove(id) {
    try {
      await deleteTask(id);
      reload();
    } catch (err) {
      setError(err);
    }
  }

  return { ...data, page, setPage, limit: LIMIT, loading, error, add, changeStatus, remove };
}