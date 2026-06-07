'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { registerUser } from '../../lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await registerUser(form);
    if (res.success) {
      router.push('/login');
    } else {
      setError(res.error?.message || 'Registration failed');
    }
    setLoading(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex' }}>
      <div style={{
        width: '420px', margin: 'auto', background: 'white',
        borderRadius: '16px', border: '0.5px solid #e2e8f0',
        padding: '40px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '32px' }}>
          <div style={{
            width: '32px', height: '32px', background: '#6366f1',
            borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12"/>
            </svg>
          </div>
          <span style={{ fontWeight: '600', fontSize: '16px', color: '#0f172a' }}>TaskFlow</span>
        </div>

        <h1 style={{ fontSize: '22px', fontWeight: '600', color: '#0f172a', marginBottom: '6px' }}>Create account</h1>
        <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '28px' }}>Start managing your tasks today</p>

        {error && (
          <div style={{
            background: '#fef2f2', color: '#dc2626', padding: '12px 14px',
            borderRadius: '8px', fontSize: '13px', marginBottom: '20px',
            border: '0.5px solid #fecaca'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
              Name
            </label>
            <input
              type="text" required value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
              style={{
                width: '100%', padding: '10px 14px', borderRadius: '8px',
                border: '0.5px solid #cbd5e1', fontSize: '14px', outline: 'none',
                background: 'white', color: '#0f172a'
              }}
            />
          </div>

          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
              Email
            </label>
            <input
              type="email" required value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="you@example.com"
              style={{
                width: '100%', padding: '10px 14px', borderRadius: '8px',
                border: '0.5px solid #cbd5e1', fontSize: '14px', outline: 'none',
                background: 'white', color: '#0f172a'
              }}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', fontSize: '13px', fontWeight: '500', color: '#374151', marginBottom: '6px' }}>
              Password
            </label>
            <input
              type="password" required value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder="Min 8 characters"
              style={{
                width: '100%', padding: '10px 14px', borderRadius: '8px',
                border: '0.5px solid #cbd5e1', fontSize: '14px', outline: 'none',
                background: 'white', color: '#0f172a'
              }}
            />
          </div>

          <button
            type="submit" disabled={loading}
            style={{
              width: '100%', padding: '11px', background: loading ? '#a5b4fc' : '#6366f1',
              color: 'white', border: 'none', borderRadius: '8px',
              fontSize: '14px', fontWeight: '500', cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', fontSize: '13px', color: '#64748b', marginTop: '24px' }}>
          Already have an account?{' '}
          <Link href="/login" style={{ color: '#6366f1', textDecoration: 'none', fontWeight: '500' }}>
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}