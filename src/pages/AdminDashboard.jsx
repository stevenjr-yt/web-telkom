import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../supabaseClient';
import { Plus, Edit2, Trash2, BookOpen, AlertCircle, FileText, ChevronRight, Eye, ShieldAlert, Code, Bold, Italic, AlertOctagon, Info, Image, List } from 'lucide-react';

const INITIAL_MOCK_ADMIN_MODULES = [
  {
    id: 'mock-1',
    title: 'Panduan Setup WSL (Windows Subsystem for Linux)',
    slug: 'setup-wsl-windows',
    description: 'Langkah demi langkah mengaktifkan dan mengonfigurasi WSL2 dengan Ubuntu di Windows untuk persiapan LKS.',
    category: 'WSL',
    difficulty: 'Basic',
    content: '# Panduan Lengkap Instalasi WSL 2 dengan Ubuntu\n\nSelamat datang di panduan...'
  },
  {
    id: 'mock-2',
    title: 'Perintah Dasar Linux (Basic Commands)',
    slug: 'perintah-dasar-linux',
    description: 'Belajar perintah wajib navigasi dan manajemen file di Linux seperti cd, ls, mkdir, pwd, dan nano.',
    category: 'Linux Basic',
    difficulty: 'Basic',
    content: '# Belajar Perintah Dasar Linux\n\nUntuk menguasai LKS...'
  }
];

export default function AdminDashboard() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  const isMockLoggedIn = sessionStorage.getItem('mock_admin_logged_in') === 'true';
  const isSupabaseConfigured =
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY;

  const [modules, setModules] = useState([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Form State
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('WSL');
  const [difficulty, setDifficulty] = useState('Basic');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  // Auth Protection
  useEffect(() => {
    if (!loading) {
      if (!user && !isMockLoggedIn) {
        navigate('/login');
      } else if (user && !isAdmin) {
        navigate('/');
      }
    }
  }, [user, isAdmin, loading, isMockLoggedIn, navigate]);

  // Load modules
  useEffect(() => {
    if (loading) return;
    if (!user && !isMockLoggedIn) return;

    async function loadModules() {
      setFetching(true);
      setError(null);

      if (isMockLoggedIn || !isSupabaseConfigured) {
        const localData = localStorage.getItem('mock_modules_admin');
        if (localData) {
          setModules(JSON.parse(localData));
        } else {
          setModules(INITIAL_MOCK_ADMIN_MODULES);
          localStorage.setItem('mock_modules_admin', JSON.stringify(INITIAL_MOCK_ADMIN_MODULES));
        }
        setFetching(false);
      } else {
        try {
          const { data, error } = await supabase
            .from('modules')
            .select('*')
            .order('created_at', { ascending: false });

          if (error) throw error;
          setModules(data || []);
        } catch (err) {
          console.error(err);
          setError('Gagal memuat modul dari database.');
        } finally {
          setFetching(false);
        }
      }
    }

    loadModules();
  }, [user, isMockLoggedIn, isSupabaseConfigured, loading]);

  // Handle Slug generation on title change
  const handleTitleChange = (e) => {
    const val = e.target.value;
    setTitle(val);
    if (!currentId) {
      const generatedSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setSlug(generatedSlug);
    }
  };

  const handleEdit = (mod) => {
    setIsEditing(true);
    setCurrentId(mod.id);
    setTitle(mod.title);
    setSlug(mod.slug);
    setCategory(mod.category);
    setDifficulty(mod.difficulty);
    setDescription(mod.description);
    setContent(mod.content);
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus modul ini?')) return;

    setError(null);
    setSuccessMsg(null);

    if (isMockLoggedIn || !isSupabaseConfigured) {
      const updated = modules.filter((m) => m.id !== id);
      setModules(updated);
      localStorage.setItem('mock_modules_admin', JSON.stringify(updated));
      setSuccessMsg('Modul simulator berhasil dihapus!');
    } else {
      try {
        const { error } = await supabase.from('modules').delete().eq('id', id);
        if (error) throw error;
        setModules(modules.filter((m) => m.id !== id));
        setSuccessMsg('Modul berhasil dihapus dari database!');
      } catch (err) {
        setError(err.message || 'Gagal menghapus modul.');
      }
    }
  };

  const handleResetForm = () => {
    setIsEditing(false);
    setCurrentId(null);
    setTitle('');
    setSlug('');
    setCategory('WSL');
    setDifficulty('Basic');
    setDescription('');
    setContent('');
    setShowPreview(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const payload = {
      title,
      slug,
      category,
      difficulty,
      description,
      content,
    };

    if (isMockLoggedIn || !isSupabaseConfigured) {
      let updated;
      if (isEditing) {
        updated = modules.map((m) =>
          m.id === currentId ? { ...m, ...payload } : m
        );
        setSuccessMsg('Modul simulator berhasil diperbarui!');
      } else {
        const newMod = {
          id: `mock-${Date.now()}`,
          ...payload,
        };
        updated = [newMod, ...modules];
        setSuccessMsg('Modul simulator baru berhasil ditambahkan!');
      }
      setModules(updated);
      localStorage.setItem('mock_modules_admin', JSON.stringify(updated));
      handleResetForm();
    } else {
      try {
        if (isEditing) {
          const { error } = await supabase
            .from('modules')
            .update({ ...payload, created_by: user.id })
            .eq('id', currentId);
          
          if (error) throw error;
          
          setModules(
            modules.map((m) =>
              m.id === currentId ? { ...m, ...payload } : m
            )
          );
          setSuccessMsg('Modul berhasil diperbarui di database!');
        } else {
          const { data, error } = await supabase
            .from('modules')
            .insert([{ ...payload, created_by: user.id }])
            .select();

          if (error) throw error;
          
          if (data && data[0]) {
            setModules([data[0], ...modules]);
          } else {
            const { data: refetched } = await supabase
              .from('modules')
              .select('*')
              .order('created_at', { ascending: false });
            setModules(refetched || []);
          }
          setSuccessMsg('Modul baru berhasil ditambahkan ke database!');
        }
        handleResetForm();
      } catch (err) {
        setError(err.message || 'Gagal menyimpan modul.');
      }
    }
  };

  const handleSimulatedLogout = () => {
    sessionStorage.removeItem('mock_admin_logged_in');
    window.location.href = '/';
  };

  // Cursor Insert Helper
  const insertMarkdown = (before, after = '') => {
    const textarea = document.getElementById('content');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end);
    const replacement = before + selected + after;
    
    setContent(text.substring(0, start) + replacement + text.substring(end));
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + selected.length);
    }, 50);
  };

  // Image Upload Helper
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setSuccessMsg('Mengunggah gambar...');

    try {
      if (isMockLoggedIn || !isSupabaseConfigured) {
        // Base64 simulation
        const reader = new FileReader();
        reader.onloadend = () => {
          insertMarkdown(`![${file.name}](${reader.result})`);
          setSuccessMsg('Gambar berhasil disimulasikan (Base64)!');
        };
        reader.readAsDataURL(file);
      } else {
        // Supabase Storage upload
        const fileExt = file.name.split('.').pop();
        const fileName = `${Math.random().toString(36).substring(2, 15)}.${fileExt}`;
        const filePath = `uploads/${fileName}`;

        const { data, error } = await supabase.storage
          .from('module-images')
          .upload(filePath, file);

        if (error) {
          throw new Error('Gagal upload ke Supabase Storage. Menggunakan fallback Base64...');
        }

        const { data: { publicUrl } } = supabase.storage
          .from('module-images')
          .getPublicUrl(filePath);

        insertMarkdown(`![${file.name}](${publicUrl})`);
        setSuccessMsg('Gambar berhasil diunggah ke Supabase Storage!');
      }
    } catch (err) {
      console.warn(err);
      setError(err.message || 'Gagal upload. Menggunakan simulasi lokal Base64...');
      
      const reader = new FileReader();
      reader.onloadend = () => {
        insertMarkdown(`![${file.name}](${reader.result})`);
      };
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return (
      <div className="admin-page container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Memeriksa otentikasi...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page container">
      <header className="admin-header glass">
        <div className="admin-title-section">
          <ShieldAlert className="text-gradient-red" size={32} />
          <div>
            <h1>Admin Control Panel</h1>
            <p>
              {isMockLoggedIn
                ? 'Mode Simulasi Aktif (Perubahan disimpan di LocalStorage Anda)'
                : `Masuk sebagai: ${user?.email}`}
            </p>
          </div>
        </div>
        {isMockLoggedIn && (
          <button className="btn btn-danger" onClick={handleSimulatedLogout}>
            Keluar Simulator
          </button>
        )}
      </header>

      {successMsg && <div className="alert-success glass">{successMsg}</div>}
      {error && <div className="alert-error glass">{error}</div>}

      <div className="admin-grid">
        {/* Module Form (Create / Edit) */}
        <section className="form-section glass">
          <h2>{isEditing ? 'Edit Modul' : 'Tambah Modul Baru'}</h2>
          
          <form onSubmit={handleSubmit} className="admin-form">
            <div className="form-group">
              <label htmlFor="title">Judul Modul</label>
              <input
                id="title"
                type="text"
                required
                value={title}
                onChange={handleTitleChange}
                placeholder="Perintah Linux Lanjutan..."
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="slug">Slug (URL)</label>
                <input
                  id="slug"
                  type="text"
                  required
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="perintah-linux-lanjutan"
                />
              </div>

              <div className="form-group">
                <label htmlFor="category">Kategori</label>
                <select id="category" value={category} onChange={(e) => setCategory(e.target.value)}>
                  <option value="WSL">WSL</option>
                  <option value="Linux Basic">Linux Basic</option>
                  <option value="Networking">Networking</option>
                  <option value="Cyber Security">Cyber Security</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="difficulty">Tingkat Kesulitan</label>
                <select id="difficulty" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                  <option value="Basic">Basic</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="desc">Deskripsi Singkat</label>
              <textarea
                id="desc"
                required
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Deskripsi singkat modul untuk halaman daftar..."
              />
            </div>

            {/* Markdown Editor section with Formatting Toolbar */}
            <div className="form-group">
              <div className="textarea-header">
                <label htmlFor="content">Materi Modul (Markdown)</label>
                <button
                  type="button"
                  className={`btn-preview ${showPreview ? 'active' : ''}`}
                  onClick={() => setShowPreview(!showPreview)}
                >
                  <Eye size={14} />
                  <span>{showPreview ? 'Sembunyikan Preview' : 'Tampilkan Preview'}</span>
                </button>
              </div>

              {/* Formatting Toolbar */}
              <div className="editor-toolbar glass">
                <button type="button" className="toolbar-btn" onClick={() => insertMarkdown('```bash\n', '\n```')} title="Blok Kode Bash">
                  <Code size={14} />
                  <span>Bash</span>
                </button>
                <button type="button" className="toolbar-btn" onClick={() => insertMarkdown('**', '**')} title="Tebal">
                  <Bold size={14} />
                  <span>Tebal</span>
                </button>
                <button type="button" className="toolbar-btn" onClick={() => insertMarkdown('*', '*')} title="Miring">
                  <Italic size={14} />
                  <span>Miring</span>
                </button>
                <button type="button" className="toolbar-btn" onClick={() => insertMarkdown('`', '`')} title="Highlight">
                  <span>Highlight</span>
                </button>
                <button type="button" className="toolbar-btn" onClick={() => insertMarkdown('- ', '')} title="List Peluru">
                  <List size={14} />
                  <span>List</span>
                </button>
                <button type="button" className="toolbar-btn" onClick={() => insertMarkdown('> [!NOTE]\n> ', '')} title="Catatan Info">
                  <Info size={14} />
                  <span>Catatan</span>
                </button>
                <button type="button" className="toolbar-btn" onClick={() => insertMarkdown('> [!IMPORTANT]\n> ', '')} title="Peringatan Penting">
                  <AlertOctagon size={14} />
                  <span>Penting</span>
                </button>
                <label className="toolbar-btn btn-upload-label" title="Unggah Foto">
                  <Image size={14} />
                  <span>Unggah Gambar</span>
                  <input type="file" accept="image/*" onChange={handleImageUpload} style={{ display: 'none' }} />
                </label>
              </div>

              <div className={`editor-wrapper ${showPreview ? 'split' : ''}`}>
                <textarea
                  id="content"
                  required
                  rows={15}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="# Judul Utama&#10;&#10;Tulis materi menggunakan sintaks markdown di sini..."
                  className="editor-textarea"
                />
                
                {showPreview && (
                  <div className="live-preview-box">
                    <div className="preview-label">Live Preview</div>
                    <div className="preview-content">
                      <div className="markdown-content">
                        {content ? (
                          <pre style={{ whiteSpace: 'pre-wrap', fontFamily: 'inherit' }}>{content}</pre>
                        ) : (
                          <p style={{ color: 'var(--text-muted)' }}>Belum ada konten untuk dipreview...</p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                <Plus size={16} />
                <span>{isEditing ? 'Simpan Perubahan' : 'Publish Modul'}</span>
              </button>
              {isEditing && (
                <button type="button" className="btn btn-secondary" onClick={handleResetForm}>
                  Batal
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Existing Modules List */}
        <section className="list-section glass">
          <h2>Daftar Modul Saat Ini</h2>
          
          {fetching ? (
            <div className="fetching-state">Memuat daftar modul...</div>
          ) : modules.length > 0 ? (
            <div className="admin-modules-list">
              {modules.map((m) => (
                <div key={m.id} className="admin-module-item glass">
                  <div className="item-info">
                    <h3>{m.title}</h3>
                    <div className="item-meta">
                      <span className="item-cat">{m.category}</span>
                      <span className="item-dot">•</span>
                      <span className={`item-diff diff-${m.difficulty.toLowerCase()}`}>
                        {m.difficulty}
                      </span>
                    </div>
                  </div>
                  <div className="item-actions">
                    <button className="btn-icon edit" title="Edit Modul" onClick={() => handleEdit(m)}>
                      <Edit2 size={16} />
                    </button>
                    <button className="btn-icon delete" title="Hapus Modul" onClick={() => handleDelete(m.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">Belum ada modul yang diunggah.</div>
          )}
        </section>
      </div>

      <style>{`
        .admin-page {
          padding-top: 2rem;
          display: flex;
          flex-direction: column;
          gap: 2rem;
          min-height: 90vh;
        }

        .admin-header {
          padding: 1.5rem 2rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1.5rem;
          background: rgba(18, 20, 32, 0.5) !important;
        }

        .admin-title-section {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .admin-title-section h1 {
          font-size: 1.75rem;
          line-height: 1.2;
        }

        .admin-title-section p {
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        /* Grid */
        .admin-grid {
          display: grid;
          grid-template-columns: 1.3fr 1fr;
          gap: 2rem;
          align-items: start;
        }

        @media (max-width: 1024px) {
          .admin-grid {
            grid-template-columns: 1fr;
          }
        }

        /* Form section */
        .form-section {
          padding: 2.5rem;
          background: rgba(18, 20, 32, 0.4) !important;
        }

        .form-section h2, .list-section h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin-bottom: 1.5rem;
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 0.5rem;
        }

        .admin-form {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .form-row {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 1rem;
        }

        @media (max-width: 600px) {
          .form-row {
            grid-template-columns: 1fr;
          }
        }

        .form-group label {
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-muted);
        }

        .admin-form input, .admin-form select, .admin-form textarea {
          width: 100%;
          padding: 0.75rem 1rem;
          border-radius: 10px;
          background: rgba(0, 0, 0, 0.2);
          border: 1px solid var(--border-color);
          color: var(--text-main);
          font-family: inherit;
          font-size: 0.95rem;
          transition: var(--transition);
        }

        .admin-form input:focus, .admin-form select:focus, .admin-form textarea:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 0 10px rgba(0, 242, 254, 0.15);
        }

        .textarea-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 0.25rem;
        }

        .btn-preview {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.75rem;
          font-family: inherit;
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
          transition: var(--transition);
        }

        .btn-preview:hover, .btn-preview.active {
          color: var(--primary);
          background: rgba(0, 242, 254, 0.08);
        }

        /* Editor Toolbar */
        .editor-toolbar {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          padding: 0.6rem 1rem;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.02) !important;
          border-color: rgba(255, 255, 255, 0.05);
          margin-bottom: 0.5rem;
        }

        .toolbar-btn {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          padding: 0.35rem 0.75rem;
          border-radius: 6px;
          border: 1px solid var(--border-color);
          background: rgba(255, 255, 255, 0.03);
          color: var(--text-muted);
          font-size: 0.8rem;
          font-weight: 500;
          cursor: pointer;
          transition: var(--transition);
          font-family: inherit;
        }

        .toolbar-btn:hover {
          color: var(--primary);
          border-color: rgba(0, 242, 254, 0.3);
          background: rgba(0, 242, 254, 0.08);
          transform: translateY(-1px);
        }

        .btn-upload-label {
          position: relative;
        }

        /* Editor Live Preview Split */
        .editor-wrapper {
          display: flex;
          flex-direction: column;
          gap: 1rem;
          width: 100%;
        }

        .editor-wrapper.split {
          display: grid;
          grid-template-columns: 1fr 1fr;
        }

        @media (max-width: 768px) {
          .editor-wrapper.split {
            grid-template-columns: 1fr;
          }
        }

        .live-preview-box {
          border: 1px solid var(--border-color);
          background: rgba(0,0,0,0.3);
          border-radius: 10px;
          display: flex;
          flex-direction: column;
          height: 100%;
          overflow: hidden;
        }

        .preview-label {
          background: rgba(255,255,255,0.03);
          border-bottom: 1px solid var(--border-color);
          padding: 0.5rem 1rem;
          font-size: 0.75rem;
          font-weight: 700;
          color: var(--text-muted);
          text-transform: uppercase;
        }

        .preview-content {
          padding: 1.25rem;
          overflow-y: auto;
          max-height: 300px;
          font-size: 0.9rem;
        }

        .form-actions {
          display: flex;
          gap: 1rem;
        }

        /* List Section */
        .list-section {
          padding: 2.5rem;
          background: rgba(18, 20, 32, 0.4) !important;
        }

        .admin-modules-list {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .admin-module-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.25rem;
          background: rgba(18, 20, 32, 0.25) !important;
        }

        .item-info h3 {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 0.25rem;
        }

        .item-meta {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.8rem;
          color: var(--text-muted);
        }

        .item-cat {
          color: var(--primary);
          font-weight: 600;
        }

        .item-diff.diff-basic { color: #10b981; }
        .item-diff.diff-intermediate { color: #f59e0b; }
        .item-diff.diff-advanced { color: #ef4444; }

        .item-actions {
          display: flex;
          gap: 0.5rem;
        }

        .btn-icon {
          width: 32px;
          height: 32px;
          border-radius: 6px;
          border: 1px solid var(--border-color);
          background: rgba(255, 255, 255, 0.02);
          color: var(--text-muted);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: var(--transition);
        }

        .btn-icon:hover {
          color: white;
        }

        .btn-icon.edit:hover {
          background: rgba(0, 242, 254, 0.1);
          border-color: var(--primary);
          color: var(--primary);
        }

        .btn-icon.delete:hover {
          background: rgba(255, 56, 56, 0.1);
          border-color: var(--secondary);
          color: var(--secondary);
        }

        .alert-success {
          background: rgba(16, 185, 129, 0.08);
          border: 1px solid rgba(16, 185, 129, 0.2);
          color: #10b981;
          padding: 1rem 1.5rem;
          border-radius: 12px;
          font-weight: 600;
        }

        .alert-error {
          background: rgba(239, 68, 68, 0.08);
          border: 1px solid rgba(239, 68, 68, 0.2);
          color: #f87171;
          padding: 1rem 1.5rem;
          border-radius: 12px;
          font-weight: 600;
        }
      `}</style>
    </div>
  );
}
