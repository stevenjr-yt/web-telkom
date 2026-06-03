import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { BookOpen, Search, Filter, Loader } from 'lucide-react';

const MOCK_MODULES = [
  {
    id: 'mock-1',
    title: 'Panduan Setup WSL (Windows Subsystem for Linux)',
    slug: 'setup-wsl-windows',
    description: 'Langkah demi langkah mengaktifkan dan mengonfigurasi WSL2 dengan Ubuntu di Windows untuk persiapan LKS.',
    category: 'WSL',
    difficulty: 'Basic',
  },
  {
    id: 'mock-2',
    title: 'Perintah Dasar Linux (Basic Commands)',
    slug: 'perintah-dasar-linux',
    description: 'Belajar perintah wajib navigasi dan manajemen file di Linux seperti cd, ls, mkdir, pwd, dan nano.',
    category: 'Linux Basic',
    difficulty: 'Basic',
  }
];

export default function Modules() {
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [categories, setCategories] = useState(['All']);

  useEffect(() => {
    async function fetchModules() {
      try {
        const { data, error } = await supabase
          .from('modules')
          .select('id, title, slug, description, category, difficulty, created_at')
          .order('created_at', { ascending: false });

        if (error || !data || data.length === 0) {
          console.warn('Menggunakan data fallback karena Supabase belum terhubung atau kosong.');
          setModules(MOCK_MODULES);
          extractCategories(MOCK_MODULES);
        } else {
          setModules(data);
          extractCategories(data);
        }
      } catch (err) {
        console.error('Fetch modules failed, using fallback data:', err);
        setModules(MOCK_MODULES);
        extractCategories(MOCK_MODULES);
      } finally {
        setLoading(false);
      }
    }
    fetchModules();
  }, []);

  const extractCategories = (data) => {
    const cats = ['All', ...new Set(data.map((m) => m.category))];
    setCategories(cats);
  };

  const filteredModules = modules.filter((m) => {
    const matchesSearch =
      m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || m.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="modules-page container">
      <header className="page-header">
        <h1 className="text-gradient-cyan">Modul Pembelajaran</h1>
        <p>Akses semua materi pembelajaran WSL, Linux Command, dan persiapan LKS Lampung secara terstruktur.</p>
      </header>

      {/* Filter and Search controls */}
      <div className="controls-bar glass">
        <div className="search-box">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Cari modul..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="filter-box">
          <Filter size={18} className="filter-icon" />
          <div className="categories-list">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`category-btn ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading-state">
          <Loader className="spinner" size={40} />
          <p>Memuat modul...</p>
        </div>
      ) : filteredModules.length > 0 ? (
        <div className="modules-grid">
          {filteredModules.map((m) => (
            <div key={m.id} className="module-card glass">
              <div className="module-card-header">
                <span className={`badge badge-${m.difficulty.toLowerCase()}`}>
                  {m.difficulty}
                </span>
                <span className="module-category">{m.category}</span>
              </div>
              <h2 className="module-title">{m.title}</h2>
              <p className="module-desc">{m.description}</p>
              <div className="module-card-footer">
                <Link to={`/modules/${m.slug}`} className="btn btn-primary btn-sm">
                  <span>Mulai Membaca</span>
                  <BookOpen size={14} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty-state glass">
          <p>Tidak ada modul yang cocok dengan kriteria pencarian Anda.</p>
        </div>
      )}

      <style>{`
        .modules-page {
          padding-top: 3rem;
          min-height: 70vh;
        }

        .page-header {
          text-align: center;
          margin-bottom: 3rem;
        }

        .page-header h1 {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
        }

        .page-header p {
          color: var(--text-muted);
          font-size: 1.05rem;
        }

        /* Controls */
        .controls-bar {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
          padding: 1.5rem;
          margin-bottom: 3rem;
          background: rgba(18, 20, 32, 0.4) !important;
        }

        .search-box {
          position: relative;
          display: flex;
          align-items: center;
        }

        .search-icon {
          position: absolute;
          left: 1rem;
          color: var(--text-muted);
        }

        .search-box input {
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

        .search-box input:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 10px rgba(0, 242, 254, 0.15);
        }

        .filter-box {
          display: flex;
          align-items: center;
          gap: 1rem;
          flex-wrap: wrap;
        }

        .filter-icon {
          color: var(--text-muted);
        }

        .categories-list {
          display: flex;
          gap: 0.5rem;
          flex-wrap: wrap;
        }

        .category-btn {
          padding: 0.4rem 1rem;
          border-radius: 8px;
          border: 1px solid var(--border-color);
          background: rgba(255, 255, 255, 0.02);
          color: var(--text-muted);
          cursor: pointer;
          font-weight: 500;
          font-size: 0.85rem;
          transition: var(--transition);
        }

        .category-btn:hover, .category-btn.active {
          background: var(--primary);
          color: var(--bg-main);
          border-color: var(--primary);
          font-weight: 600;
        }

        /* Modules Grid */
        .modules-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
          gap: 2rem;
        }

        .module-card {
          padding: 2rem;
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
          background: rgba(18, 20, 32, 0.35) !important;
        }

        .module-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .module-category {
          font-size: 0.8rem;
          color: var(--primary);
          font-weight: 600;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .module-title {
          font-size: 1.35rem;
          font-weight: 700;
          line-height: 1.3;
          flex-grow: 0;
        }

        .module-desc {
          color: var(--text-muted);
          font-size: 0.95rem;
          line-height: 1.6;
          flex-grow: 1;
        }

        .module-card-footer {
          margin-top: 0.5rem;
        }

        .btn-sm {
          padding: 0.5rem 1.25rem;
          font-size: 0.85rem;
          border-radius: 8px;
        }

        /* Loading / Empty States */
        .loading-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 1rem;
          padding: 4rem 0;
          color: var(--text-muted);
        }

        .spinner {
          animation: spin 1s linear infinite;
          color: var(--primary);
        }

        @keyframes spin {
          100% { transform: rotate(360deg); }
        }

        .empty-state {
          text-align: center;
          padding: 3rem;
          color: var(--text-muted);
        }

        @media (min-width: 768px) {
          .controls-bar {
            flex-direction: row;
            align-items: center;
          }
          .search-box {
            flex-grow: 1;
          }
        }
      `}</style>
    </div>
  );
}
