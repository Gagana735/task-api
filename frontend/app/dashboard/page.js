'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getTasks, createTask, updateTask, deleteTask } from '../../lib/api';
import Link from 'next/link';

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];
const STATUSES = ['TODO', 'IN_PROGRESS', 'DONE', 'CANCELLED'];

const priorityColors = {
  LOW: { bg: '#f0fdf4', color: '#16a34a' },
  MEDIUM: { bg: '#fffbeb', color: '#d97706' },
  HIGH: { bg: '#fef2f2', color: '#dc2626' },
  URGENT: { bg: '#fdf4ff', color: '#9333ea' },
};

const statusColors = {
  TODO: { bg: '#f1f5f9', color: '#475569' },
  IN_PROGRESS: { bg: '#eff6ff', color: '#2563eb' },
  DONE: { bg: '#f0fdf4', color: '#16a34a' },
  CANCELLED: { bg: '#fef2f2', color: '#dc2626' },
};

export default function Dashboard() {
  const router = useRouter();
  const [tasks, setTasks] = useState([]);
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', priority: 'MEDIUM', status: 'TODO' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const t = localStorage.getItem('token');
    const u = localStorage.getItem('user');
    if (!t) { router.push('/login'); return; }
    setToken(t);
    setUser(JSON.parse(u));
    fetchTasks(t);
  }, []);

  const fetchTasks = async (t) => {
    setLoading(true);
    const res = await getTasks(t);
    if (res.success) setTasks(res.data.tasks);
    else if (res.error?.code === 'UNAUTHORIZED') router.push('/login');
    setLoading(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  };

  const openCreate = () => {
    setEditTask(null);
    setForm({ title: '', description: '', priority: 'MEDIUM', status: 'TODO' });
    setError('');
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditTask(task);
    setForm({ title: task.title, description: task.description || '', priority: task.priority, status: task.status });
    setError('');
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) { setError('Title is required'); return; }
    setSaving(true);
    setError('');
    let res;
    if (editTask) {
      res = await updateTask(token, editTask.id, form);
    } else {
      res = await createTask(token, form);
    }
    if (res.success) {
      await fetchTasks(token);
      setShowModal(false);
    } else {
      setError(res.error?.message || 'Something went wrong');
    }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this task?')) return;
    await deleteTask(token, id);
    setTasks(tasks.filter(t => t.id !== id));
  };

  const handleToggleDone = async (task) => {
    const newStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
    const res = await updateTask(token, task.id, { status: newStatus });
    if (res.success) setTasks(tasks.map(t => t.id === task.id ? res.data.task : t));
  };

  const filtered = tasks.filter(t => {
    if (filter === 'ALL') return true;
    if (filter === 'ACTIVE') return t.status !== 'DONE' && t.status !== 'CANCELLED';
    if (filter === 'DONE') return t.status === 'DONE';
    return true;
  });

  const counts = {
    total: tasks.length,
    active: tasks.filter(t => t.status !== 'DONE' && t.status !== 'CANCELLED').length,
    done: tasks.filter(t => t.status === 'DONE').length,
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'U';

  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc' }}>

      {/* Sidebar */}
      <div style={{
        width: '220px', background: '#0f172a', padding: '24px 16px',
        display: 'flex', flexDirection: 'column', gap: '4px',
        position: 'fixed', top: 0, left: 0, height: '100vh'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 8px 20px', borderBottom: '0.5px solid rgba(255,255,255,0.08)', marginBottom: '8px' }}>
          <div style={{ width: '30px', height: '30px', background: '#6366f1', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </div>
          <span style={{ fontWeight: '600', fontSize: '15px', color: '#f1f5f9' }}>TaskFlow</span>
        </div>

        <Link href="/dashboard" style={{ textDecoration: 'none' }}>
  <div style={{
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '8px 10px', borderRadius: '8px', cursor: 'pointer',
    background: 'rgba(99,102,241,0.15)', color: '#a5b4fc', fontSize: '13px'
  }}>
    <span>⊞</span>
    <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
      Dashboard
      {counts.active > 0 && (
        <span style={{ fontSize: '11px', background: '#6366f1', color: 'white', padding: '1px 7px', borderRadius: '20px' }}>
          {counts.active}
        </span>
      )}
    </span>
  </div>
</Link>

<Link href="/tasks" style={{ textDecoration: 'none' }}>
  <div style={{
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '8px 10px', borderRadius: '8px', cursor: 'pointer',
    background: 'transparent', color: '#94a3b8', fontSize: '13px'
  }}>
    <span>☑</span><span>All Tasks</span>
  </div>
</Link>

        <div style={{ marginTop: 'auto', borderTop: '0.5px solid rgba(255,255,255,0.08)', paddingTop: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '6px 8px' }}>
            <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: '#6366f1', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: '500', color: 'white', flexShrink: 0 }}>
              {initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: '13px', color: '#f1f5f9', fontWeight: '500', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.name}</div>
              <div style={{ fontSize: '11px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user?.email}</div>
            </div>
            <button onClick={handleLogout} title="Logout" style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b', fontSize: '16px', padding: '4px' }}>
              ⇥
            </button>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div style={{ marginLeft: '220px', flex: 1, padding: '28px 32px' }}>

        {/* Top bar */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '24px' }}>
          <div>
            <h1 style={{ fontSize: '20px', fontWeight: '600', color: '#0f172a' }}>Dashboard</h1>
            <p style={{ fontSize: '13px', color: '#94a3b8', marginTop: '2px' }}>{today}</p>
          </div>
          <button onClick={openCreate} style={{
            display: 'flex', alignItems: 'center', gap: '6px',
            background: '#6366f1', color: 'white', border: 'none',
            padding: '9px 16px', borderRadius: '8px', fontSize: '13px',
            fontWeight: '500', cursor: 'pointer'
          }}>
            + New Task
          </button>
        </div>

        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px', marginBottom: '24px' }}>
          {[
            { label: 'Total Tasks', value: counts.total, dot: '#6366f1' },
            { label: 'In Progress', value: counts.active, dot: '#f59e0b' },
            { label: 'Completed', value: counts.done, dot: '#10b981' },
          ].map(s => (
            <div key={s.label} style={{ background: 'white', border: '0.5px solid #e2e8f0', borderRadius: '10px', padding: '14px 16px' }}>
              <div style={{ fontSize: '11px', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: s.dot, display: 'inline-block' }}></span>
                {s.label}
              </div>
              <div style={{ fontSize: '26px', fontWeight: '600', color: '#0f172a' }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Filter + Task list */}
        <div style={{ background: 'white', border: '0.5px solid #e2e8f0', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', borderBottom: '0.5px solid #f1f5f9' }}>
            <span style={{ fontSize: '13px', fontWeight: '500', color: '#0f172a' }}>Tasks</span>
            <div style={{ display: 'flex', gap: '6px' }}>
              {['ALL', 'ACTIVE', 'DONE'].map(f => (
                <button key={f} onClick={() => setFilter(f)} style={{
                  fontSize: '11px', padding: '4px 12px', borderRadius: '20px', cursor: 'pointer',
                  border: filter === f ? 'none' : '0.5px solid #e2e8f0',
                  background: filter === f ? '#6366f1' : 'transparent',
                  color: filter === f ? 'white' : '#64748b', fontWeight: '500'
                }}>
                  {f.charAt(0) + f.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#94a3b8', fontSize: '14px' }}>Loading tasks...</div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: '60px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>📋</div>
              <p style={{ fontSize: '14px', fontWeight: '500', color: '#0f172a', marginBottom: '4px' }}>No tasks yet</p>
              <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '16px' }}>Click "New Task" to get started</p>
              <button onClick={openCreate} style={{
                background: '#6366f1', color: 'white', border: 'none',
                padding: '8px 16px', borderRadius: '8px', fontSize: '13px',
                fontWeight: '500', cursor: 'pointer'
              }}>
                Create your first task
              </button>
            </div>
          ) : (
            filtered.map((task, i) => (
              <div key={task.id} style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '12px 16px',
                borderBottom: i < filtered.length - 1 ? '0.5px solid #f8fafc' : 'none',
                opacity: task.status === 'DONE' ? 0.6 : 1
              }}>
                {/* Checkbox */}
                <button onClick={() => handleToggleDone(task)} style={{
                  width: '20px', height: '20px', borderRadius: '50%', flexShrink: 0,
                  border: task.status === 'DONE' ? 'none' : '1.5px solid #cbd5e1',
                  background: task.status === 'DONE' ? '#6366f1' : 'transparent',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  {task.status === 'DONE' && (
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  )}
                </button>

                {/* Task info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '13px', fontWeight: '500', color: '#0f172a',
                    textDecoration: task.status === 'DONE' ? 'line-through' : 'none',
                    color: task.status === 'DONE' ? '#94a3b8' : '#0f172a',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                  }}>
                    {task.title}
                  </div>
                  {task.description && (
                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {task.description}
                    </div>
                  )}
                </div>

                {/* Status badge */}
                <span style={{
                  fontSize: '11px', padding: '3px 10px', borderRadius: '20px', fontWeight: '500', whiteSpace: 'nowrap',
                  background: statusColors[task.status]?.bg, color: statusColors[task.status]?.color
                }}>
                  {task.status.replace('_', ' ')}
                </span>

                {/* Priority badge */}
                <span style={{
                  fontSize: '11px', padding: '3px 10px', borderRadius: '20px', fontWeight: '500', whiteSpace: 'nowrap',
                  background: priorityColors[task.priority]?.bg, color: priorityColors[task.priority]?.color
                }}>
                  {task.priority}
                </span>

                {/* Actions */}
                <div style={{ display: 'flex', gap: '4px', flexShrink: 0 }}>
                  <button onClick={() => openEdit(task)} style={{
                    width: '28px', height: '28px', borderRadius: '6px', border: '0.5px solid #e2e8f0',
                    background: 'transparent', cursor: 'pointer', color: '#64748b', fontSize: '13px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>✎</button>
                  <button onClick={() => handleDelete(task.id)} style={{
                    width: '28px', height: '28px', borderRadius: '6px', border: '0.5px solid #e2e8f0',
                    background: 'transparent', cursor: 'pointer', color: '#ef4444', fontSize: '13px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>✕</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50
        }}>
          <div style={{
            background: 'white', borderRadius: '16px', padding: '28px',
            width: '460px', boxShadow: '0 20px 40px rgba(0,0,0,0.15)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '600', color: '#0f172a' }}>
                {editTask ? 'Edit Task' : 'New Task'}
              </h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', fontSize: '18px', cursor: 'pointer', color: '#94a3b8' }}>✕</button>
            </div>

            {error && (
              <div style={{ background: '#fef2f2', color: '#dc2626', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', marginBottom: '16px' }}>
                {error}
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>Title *</label>
                <input
                  type="text" value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="What needs to be done?"
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '0.5px solid #cbd5e1', fontSize: '13px', outline: 'none', color: '#0f172a' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>Description</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Add details..."
                  rows={3}
                  style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '0.5px solid #cbd5e1', fontSize: '13px', outline: 'none', resize: 'vertical', color: '#0f172a', fontFamily: 'inherit' }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>Priority</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '0.5px solid #cbd5e1', fontSize: '13px', outline: 'none', background: 'white', color: '#0f172a' }}
                  >
                    {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '12px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    style={{ width: '100%', padding: '9px 12px', borderRadius: '8px', border: '0.5px solid #cbd5e1', fontSize: '13px', outline: 'none', background: 'white', color: '#0f172a' }}
                  >
                    {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                  </select>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '24px' }}>
              <button onClick={() => setShowModal(false)} style={{
                flex: 1, padding: '10px', borderRadius: '8px',
                border: '0.5px solid #e2e8f0', background: 'transparent',
                fontSize: '13px', cursor: 'pointer', color: '#64748b', fontWeight: '500'
              }}>
                Cancel
              </button>
              <button onClick={handleSave} disabled={saving} style={{
                flex: 1, padding: '10px', borderRadius: '8px',
                background: saving ? '#a5b4fc' : '#6366f1', color: 'white',
                border: 'none', fontSize: '13px', cursor: saving ? 'not-allowed' : 'pointer',
                fontWeight: '500'
              }}>
                {saving ? 'Saving...' : editTask ? 'Save Changes' : 'Create Task'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}