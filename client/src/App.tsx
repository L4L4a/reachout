import { useEffect, useState } from 'react';
import { getMe } from './api';
import AuthForm from './components/AuthForm';
import GenerateForm from './components/GenerateForm';

export default function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    // check if token is still valid
    getMe()
      .then(u => setUser(u))
      .catch(() => localStorage.removeItem('token'))
      .finally(() => setLoading(false));
  }, []);

  function handleAuth(token: string, user: any) {
    setUser(user);
  }

  function handleLogout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  if (loading) {
    return (
      <div style={{ backgroundColor: '#0f0f1a', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <p style={{ color: '#888' }}>loading...</p>
      </div>
    );
  }

  return user
    ? <GenerateForm user={user} onLogout={handleLogout} />
    : <AuthForm onAuth={handleAuth} />;
}