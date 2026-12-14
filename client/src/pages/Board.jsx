import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api/client';
import StatusBadge from '../components/StatusBadge';

const COLUMNS = ['backlog', 'in_progress', 'review', 'done'];
const NEXT = {
  backlog: ['in_progress'],
  in_progress: ['backlog', 'review'],
  review: ['in_progress', 'done'],
  done: ['in_progress'],
};
const emptyForm = { title: '', priority: 'medium', assignee: '', dueDate: '' };

export default function Board() {
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState('');
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [openHistory, setOpenHistory] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/projects')
      .then((r) => {
        setProjects(r.data);
        if (r.data[0]) setProjectId(r.data[0]._id);
        else setLoading(false);
      })
      .catch((e) => {
        setError(errMsg(e));
        setLoading(false);
      });
  }, []);

  const loadTasks = () => {
    if (!projectId) return;
    api
      .get('/tasks', { params: { project: projectId } })
      .then((r) => setTasks(r.data))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTasks();
  }, [projectId]);

  const addTask = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tasks', {
        ...form,
        project: projectId,
        dueDate: form.dueDate || undefined,
      });
      setForm(emptyForm);
      loadTasks();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const move = async (id, status) => {
    setError('');
    try {
      await api.patch(`/tasks/${id}/move`, { status });
      loadTasks();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      loadTasks();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const change = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  if (loading) return <p>Loading...</p>;
  if (projects.length === 0)
    return (
      <p>
        No projects yet. <Link to="/projects">Create a project</Link> first.
      </p>
    );

  return (
    <>
      <h2>Board</h2>
      <select value={projectId} onChange={(e) => setProjectId(e.target.value)}>
        {projects.map((p) => (
          <option key={p._id} value={p._id}>
            {p.name}
          </option>
        ))}
      </select>

      <form className="form" onSubmit={addTask}>
        <input
          placeholder="Task title *"
          value={form.title}
          onChange={change('title')}
        />
        <select value={form.priority} onChange={change('priority')}>
          <option>low</option>
          <option>medium</option>
          <option>high</option>
        </select>
        <input
          placeholder="Assignee"
          value={form.assignee}
          onChange={change('assignee')}
        />
        <input type="date" value={form.dueDate} onChange={change('dueDate')} />
        <button>Add task</button>
      </form>

      {error && <p className="error">{error}</p>}

      <div className="board">
        {COLUMNS.map((col) => {
          const items = tasks.filter((t) => t.status === col);
          return (
            <div className="column" key={col}>
              <h4>
                {col.replace('_', ' ')} ({items.length})
              </h4>
              {items.length === 0 && <small>Empty</small>}
              {items.map((t) => (
                <div className="task" key={t._id}>
                  <b>{t.title}</b>
                  <div>
                    <StatusBadge value={t.priority} />{' '}
                    {t.assignee && <small>@{t.assignee}</small>}
                  </div>
                  {t.dueDate && (
                    <small className={t.isOverdue ? 'overdue' : ''}>
                      Due {new Date(t.dueDate).toLocaleDateString()}{' '}
                      {t.isOverdue && '(overdue)'}
                    </small>
                  )}
                  <div className="actions">
                    {NEXT[t.status].map((s) => (
                      <button key={s} onClick={() => move(t._id, s)}>
                        → {s.replace('_', ' ')}
                      </button>
                    ))}
                    <button
                      className="link"
                      onClick={() =>
                        setOpenHistory(openHistory === t._id ? null : t._id)
                      }
                    >
                      History
                    </button>
                    <button className="danger" onClick={() => remove(t._id)}>
                      ✕
                    </button>
                  </div>
                  {openHistory === t._id && (
                    <ul>
                      {t.history.map((h, i) => (
                        <li key={i}>
                          {h.from || 'created'} → {h.to} ·{' '}
                          {new Date(h.at).toLocaleString()}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </>
  );
}