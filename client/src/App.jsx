import { Route, Routes } from 'react-router';
import TasksPage from './pages/TasksPage.jsx';

export default function App() {
  return (
    <>
      <h1>Study Tracker</h1>
      <Routes>
        <Route path="/" element={<TasksPage />} />
      </Routes>
    </>
  );
}