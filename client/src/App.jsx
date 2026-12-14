import { NavLink, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import Board from './pages/Board';

export default function App() {
  return (
    <>
      <nav className="nav">
        <strong>FlowBoard</strong>
        <NavLink to="/">Dashboard</NavLink>
        <NavLink to="/board">Board</NavLink>
        <NavLink to="/projects">Projects</NavLink>
      </nav>
      <main className="container">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/board" element={<Board />} />
          <Route path="/projects" element={<Projects />} />
        </Routes>
      </main>
    </>
  );
}