import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Modules from './pages/Modules';
import ModuleDetail from './pages/ModuleDetail';
import TerminalMock from './pages/TerminalMock';
import WSLChecklist from './pages/WSLChecklist';
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        {/* Ambient background glows */}
        <div className="glow-bg">
          <div className="glow-orb-1"></div>
          <div className="glow-orb-2"></div>
        </div>

        <div className="app-layout">
          <Navbar />
          
          <main className="app-main-content">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/modules" element={<Modules />} />
              <Route path="/modules/:slug" element={<ModuleDetail />} />
              <Route path="/terminal" element={<TerminalMock />} />
              <Route path="/checklist" element={<WSLChecklist />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<AdminDashboard />} />
            </Routes>
          </main>

          <Footer />
        </div>
      </Router>
      
      <style>{`
        .app-layout {
          display: flex;
          flex-direction: column;
          min-height: 100vh;
        }

        .app-main-content {
          flex-grow: 1;
          padding-bottom: 4rem;
        }
      `}</style>
    </AuthProvider>
  );
}
