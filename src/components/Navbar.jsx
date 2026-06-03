import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Shield, BookOpen, Terminal, CheckSquare, LogOut, LayoutDashboard, LogIn } from 'lucide-react';
import { useState } from 'react';

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (err) {
      console.error('Logout failed:', err.message);
    }
  };

  return (
    <nav className="navbar glass">
      <div className="container nav-container">
        <Link to="/" className="nav-logo">
          <Shield className="logo-icon text-gradient-cyan" />
          <span className="logo-text">
            <span className="text-gradient-cyan">DCSC</span>
            <span className="logo-divider">×</span>
            <span className="text-gradient-red">SMK Telkom Lampung</span>
          </span>
        </Link>

        {/* Mobile menu button */}
        <button className="mobile-menu-btn" onClick={() => setIsOpen(!isOpen)}>
          <span className={`hamburger ${isOpen ? 'active' : ''}`}></span>
        </button>

        <div className={`nav-links ${isOpen ? 'active' : ''}`}>
          <Link to="/modules" className="nav-item" onClick={() => setIsOpen(false)}>
            <BookOpen size={18} />
            <span>Modul</span>
          </Link>
          <Link to="/terminal" className="nav-item" onClick={() => setIsOpen(false)}>
            <Terminal size={18} />
            <span>Terminal</span>
          </Link>
          <Link to="/checklist" className="nav-item" onClick={() => setIsOpen(false)}>
            <CheckSquare size={18} />
            <span>WSL Checklist</span>
          </Link>

          {user ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="nav-item admin-badge" onClick={() => setIsOpen(false)}>
                  <LayoutDashboard size={18} />
                  <span>Admin Panel</span>
                </Link>
              )}
              <button onClick={handleLogout} className="btn btn-secondary btn-nav-logout">
                <LogOut size={16} />
                <span>Keluar</span>
              </button>
            </>
          ) : (
            <Link to="/login" className="btn btn-primary btn-nav-login" onClick={() => setIsOpen(false)}>
              <LogIn size={16} />
              <span>Admin Login</span>
            </Link>
          )}
        </div>
      </div>
      
      <style>{`
        .navbar {
          position: sticky;
          top: 1rem;
          margin: 1rem auto;
          max-width: 1240px;
          z-index: 100;
          padding: 0.75rem 0;
          border-radius: 20px !important;
          background: rgba(10, 11, 19, 0.75) !important;
        }

        .nav-container {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 1.5rem !important;
        }

        .nav-logo {
          display: flex;
          align-items: center;
          gap: 0.75rem;
          text-decoration: none;
          font-weight: 800;
          font-size: 1.25rem;
        }

        .logo-icon {
          width: 28px;
          height: 28px;
        }

        .logo-text {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .logo-divider {
          color: var(--text-muted);
          font-weight: 300;
          font-size: 0.95rem;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 1.5rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--text-muted);
          text-decoration: none;
          font-weight: 500;
          font-size: 0.95rem;
          transition: var(--transition);
          padding: 0.5rem 0.75rem;
          border-radius: 8px;
        }

        .nav-item:hover {
          color: var(--text-main);
          background: rgba(255, 255, 255, 0.05);
        }

        .admin-badge {
          background: rgba(0, 242, 254, 0.08);
          border: 1px solid rgba(0, 242, 254, 0.15);
          color: var(--primary) !important;
        }

        .admin-badge:hover {
          background: rgba(0, 242, 254, 0.15) !important;
        }

        .btn-nav-logout {
          padding: 0.5rem 1rem;
          font-size: 0.88rem;
          gap: 0.4rem;
        }

        .btn-nav-login {
          padding: 0.5rem 1rem;
          font-size: 0.88rem;
          gap: 0.4rem;
        }

        .mobile-menu-btn {
          display: none;
          background: none;
          border: none;
          cursor: pointer;
          padding: 0.5rem;
        }

        .hamburger {
          display: block;
          width: 24px;
          height: 2px;
          background: var(--text-main);
          position: relative;
          transition: var(--transition);
        }

        .hamburger::before, .hamburger::after {
          content: '';
          display: block;
          width: 24px;
          height: 2px;
          background: var(--text-main);
          position: absolute;
          transition: var(--transition);
        }

        .hamburger::before { top: -8px; }
        .hamburger::after { bottom: -8px; }

        .hamburger.active { background: transparent; }
        .hamburger.active::before { transform: rotate(45deg); top: 0; }
        .hamburger.active::after { transform: rotate(-45deg); bottom: 0; }

        @media (max-width: 768px) {
          .mobile-menu-btn {
            display: block;
          }

          .nav-links {
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            background: rgba(10, 11, 19, 0.95);
            backdrop-filter: var(--glass-blur);
            flex-direction: column;
            padding: 1.5rem;
            border-radius: 0 0 20px 20px;
            border: 1px solid var(--border-color);
            border-top: none;
            display: none;
            box-shadow: var(--glass-shadow);
          }

          .nav-links.active {
            display: flex;
          }

          .nav-item {
            width: 100%;
            justify-content: center;
          }

          .btn-nav-logout, .btn-nav-login {
            width: 100%;
            justify-content: center;
          }
        }
      `}</style>
    </nav>
  );
}
