import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/client';

export default function Projects() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () =>
    api
      .get('/projects')
      .then((r) => setList(r.data))
      .catch((e) => setError(errMsg(e)))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/projects', form);
      setForm({ name: '', description: '' });
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  const remove = async (id) => {
    if (!window.confirm('Delete project and all its tasks?')) return;
    try {
      await api.delete(`/projects/${id}`);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <>
      <h2>Projects</h2>
      <form className="form" onSubmit={submit}>
        <input
          placeholder="Project name *"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <input
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
        />
        <button>Add project</button>
      </form>
      {error && <p className="error">{error}</p>}
      {loading ? (
        <p>Loading...</p>
      ) : list.length === 0 ? (
        <p>No projects yet. Create one above.</p>
      ) : (
        list.map((p) => (
          <div className="row" key={p._id}>
            <span>
              <b>{p.name}</b> {p.description && `· ${p.description}`}
            </span>
            <button className="danger" onClick={() => remove(p._id)}>
              Delete
            </button>
          </div>
        ))
      )}
    </>
  );
}