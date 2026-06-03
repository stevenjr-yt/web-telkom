import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, Key, Mail, AlertTriangle, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../supabaseClient';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const isSupabaseConfigured =
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY;

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (!isSupabaseConfigured) {
        throw new Error('Supabase URL atau Anon Key belum diset di file env.');
      }
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Login gagal. Periksa kembali email dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  // Mock Developer Login to preview features
  const handleMockLogin = () => {
    // Write mock profile details to sessionStorage to bypass auth check in frontend
    sessionStorage.setItem('mock_admin_logged_in', 'true');
    // Force page reload/redirect to show admin state
    window.location.href = '/admin';
  };

  return (
    <div className="login-page container">
      <div className="login-card glass pulse-glow">
        <div className="login-header">
          <div className="icon-wrapper">
            <Shield size={32} className="text-gradient-cyan" />
          </div>
          <h2>Admin Login</h2>
          <p>Khusus admin Darmajaya & SMK Telkom untuk manajemen modul.</p>
        </div>

        {error && (
          <div className="error-alert">
            <AlertTriangle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <div className="input-wrapper">
              <Mail size={18} className="input-icon" />
              <input
                id="email"
                type="email"
                required
                placeholder="admin@smktelkom.sch.id"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <div className="input-wrapper">
              <Key size={18} className="input-icon" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-submit"
            disabled={loading}
          >
            <span>{loading ? 'Menghubungkan...' : 'Masuk ke Admin Panel'}</span>
          </button>
        </form>

        {!isSupabaseConfigured && (
          <div className="supabase-warning-card">
            <h4>⚠️ Info Simulasi Pengembang</h4>
            <p>
              Supabase belum terhubung (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY kosong di env). 
              Anda bisa masuk menggunakan simulator untuk mencoba Admin Panel.
            </p>
            <button className="btn btn-secondary btn-mock-login" onClick={handleMockLogin}>
              Masuk dengan Simulator Admin
            </button>
          </div>
        )}
      </div>

      <style>{`
        .login-page {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 75vh;
        }

        .login-card {
          width: 100%;
          max-width: 450px;
          padding: 3rem 2.5rem;
          background: rgba(18, 20, 32, 0.45) !important;
        }

        .login-header {
          text-align: center;
          margin-bottom: 2rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
        }

        .icon-wrapper {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          background: rgba(0, 242, 254, 0.08);
          border: 1px solid rgba(0, 242, 254, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 0.5rem;
        }

        .login-header h2 {
          font-size: 1.75rem;
          font-weight: 800;
        }

        .login-header p {
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .input-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .input-group label {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 1rem;
          color: var(--text-muted);
        }

        .input-wrapper input {
          width: 100%;
          padding: 0.75rem 1rem 0.75rem 2.8rem;
          border-radius: 10px;
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid var(--border-color);
          color: var(--text-main);
          font-family: inherit;
          font-size: 0.95rem;
          transition: var(--transition);
        }

        .input-wrapper input:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 10px rgba(0, 242, 254, 0.15);
        }

        .toggle-password {
          position: absolute;
          right: 1rem;
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 0.25rem;
          display: flex;
          align-items: center;
        }

        .toggle-password:hover {
          color: var(--text-main);
        }

        .btn-submit {
          width: 100%;
          justify-content: center;
          margin-top: 1rem;
        }

        .error-alert {
          background: rgba(239, 68, 68, 0.1);
          border: 1px solid rgba(239, 68, 68, 0.2);
          color: #f87171;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          margin-bottom: 1.5rem;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          font-size: 0.9rem;
        }

        .supabase-warning-card {
          margin-top: 2rem;
          padding: 1.25rem;
          background: rgba(245, 158, 11, 0.05);
          border: 1px solid rgba(245, 158, 11, 0.15);
          border-radius: 10px;
          font-size: 0.85rem;
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .supabase-warning-card h4 {
          color: #fbbf24;
          font-weight: 700;
        }

        .supabase-warning-card p {
          color: var(--text-muted);
          line-height: 1.5;
        }

        .btn-mock-login {
          width: 100%;
          justify-content: center;
          font-size: 0.8rem;
          padding: 0.5rem 1rem;
          background: rgba(245, 158, 11, 0.1);
          color: #fbbf24;
          border-color: rgba(245, 158, 11, 0.2);
        }

        .btn-mock-login:hover {
          background: #fbbf24;
          color: var(--bg-main);
        }
      `}</style>
    </div>
  );
}
