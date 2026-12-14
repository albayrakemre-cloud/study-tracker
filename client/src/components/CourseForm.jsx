import { useState } from 'react';
import ErrorMessage from './ErrorMessage.jsx';

const empty = { name: '', code: '' };

export default function CourseForm({ onCreate }) {
  const [form, setForm] = useState(empty);
  const [error, setError] = useState(null);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError(null);
    try {
      await onCreate(form);
      setForm(empty);
    } catch (err) {
      setError(err);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit}>
        <input name="name" placeholder="Course name" value={form.name} onChange={handleChange} />
        <input name="code" placeholder="Code (e.g. WEB101)" value={form.code} onChange={handleChange} />
        <button type="submit">Add course</button>
      </form>
      <ErrorMessage error={error} />
    </>
  );
}