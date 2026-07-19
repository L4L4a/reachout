import { useState } from 'react';
import { login, register } from '../api';

interface Props {
  onAuth: (token: string, user: any) => void;
}

export default function AuthForm({ onAuth }: Props) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit() {
    if (!email || !password || (!isLogin && !name)) return;
    setLoading(true);
    setError('');

    try {
      const data = isLogin
        ? await login(email, password)
        : await register(email, password, name);

      localStorage.setItem('token', data.token);
      onAuth(data.token, data.user);
    } catch (err: any) {
      setError(err.response?.data?.error || 'something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#0f0f1a',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      <div style={{
        backgroundColor: '#1a1a2e',
        border: '1px solid #333',
        borderRadius: '12px',
        padding: '40px',
        width: '380px',
      }}>
        <h1 style={{ color: '#fff', fontSize: '24px', fontWeight: 700, marginBottom: '8px' }}>
          ReachOut
        </h1>
        <p style={{ color: '#888', fontSize: '14px', marginBottom: '32px' }}>
          AI cold outreach for CS students
        </p>

        {!isLogin && (
          <input
            placeholder="Your name"
            value={name}
            onChange={e => setName(e.target.value)}
            style={inputStyle}
          />
        )}
        <input
          placeholder="Email"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          style={inputStyle}
        />
        <input
          placeholder="Password"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSubmit()}
          style={inputStyle}
        />

        {error && <p style={{ color: '#ef4444', fontSize: '13px', marginBottom: '12px' }}>{error}</p>}

        <button
          onClick={handleSubmit}
          disabled={loading}
          style={{
            width: '100%',
            padding: '12px',
            backgroundColor: '#4f46e5',
            color: '#fff',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: 600,
            cursor: loading ? 'not-allowed' : 'pointer',
            opacity: loading ? 0.7 : 1,
            marginBottom: '16px',
          }}
        >
          {loading ? 'loading...' : isLogin ? 'Sign In' : 'Create Account'}
        </button>

        <p style={{ color: '#888', fontSize: '13px', textAlign: 'center' }}>
          {isLogin ? "Don't have an account? " : 'Already have an account? '}
          <span
            onClick={() => setIsLogin(!isLogin)}
            style={{ color: '#4f46e5', cursor: 'pointer' }}
          >
            {isLogin ? 'Sign up' : 'Sign in'}
          </span>
        </p>
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  backgroundColor: '#0f0f1a',
  border: '1px solid #333',
  borderRadius: '8px',
  color: '#fff',
  fontSize: '14px',
  marginBottom: '12px',
  boxSizing: 'border-box',
};