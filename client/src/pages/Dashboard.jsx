import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/client';

export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState('');
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/projects')
      .then((r) => setProjects(r.data))
      .catch((e) => setError(errMsg(e)));
  }, []);

  useEffect(() => {
    api
      .get('/stats', { params: projectId ? { project: projectId } : {} })
      .then((r) => setStats(r.data))
      .catch((e) => setError(errMsg(e)));
  }, [projectId]);

  if (error) return <p className="error">{error}</p>;
  if (!stats) return <p>Loading...</p>;

  const cards = [
    ['Total tasks', stats.total],
    ['Backlog', stats.byStatus.backlog],
    ['In progress', stats.byStatus.in_progress],
    ['In review', stats.byStatus.review],
    ['Done', stats.byStatus.done],
    ['Overdue', stats.overdue],
    ['Done (last 7 days)', stats.doneLast7Days],
    ['Avg cycle time', `${stats.avgCycleHours} h`],
  ];

  return (
    <>
      <h2>Dashboard</h2>
      <select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
        <option value="">All projects</option>
        {projects.map((p) => (
          <option key={p._id} value={p._id}>
            {p.name}
          </option>
        ))}
      </select>
      <div className="cards" style={{ marginTop: 16 }}>
        {cards.map(([label, value]) => (
          <div className="card" key={label}>
            <small>{label}</small>
            <h3>{value}</h3>
          </div>
        ))}
      </div>
    </>
  );
}