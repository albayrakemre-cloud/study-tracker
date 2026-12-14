import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <p>
      Page not found. <Link to="/">Go to tasks</Link>
    </p>
  );
}