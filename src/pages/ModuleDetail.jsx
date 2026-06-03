import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { BookOpen, ChevronLeft, Calendar, User, Copy, Check, AlertCircle } from 'lucide-react';

const MOCK_MODULE_CONTENTS = {
  'setup-wsl-windows': {
    title: 'Panduan Setup WSL (Windows Subsystem for Linux)',
    category: 'WSL',
    difficulty: 'Basic',
    created_at: '2026-06-03T12:00:00Z',
    author: 'Darmajaya Cyber Security Club',
    content: `# Panduan Lengkap Instalasi WSL 2 dengan Ubuntu

Selamat datang di panduan persiapan **LKS Provinsi Lampung**! Sebelum kita masuk ke perintah Linux, kita perlu menyiapkan lingkungan pengembangan Linux di dalam Windows kita menggunakan **WSL (Windows Subsystem for Linux)**.

## Prasyarat
- Windows 10 versi 2004 ke atas (Build 19041 ke atas) atau Windows 11.
- Virtualisasi diaktifkan di BIOS (biasanya sudah aktif di laptop modern).

## Langkah 1: Mengaktifkan WSL
Buka **PowerShell** sebagai Administrator (Run as Administrator) dan ketikkan perintah berikut:

\`\`\`powershell
wsl --install
\`\`\`

Perintah ini akan secara otomatis mendownload kernel Linux WSL terbaru, mengaktifkan fitur opsional Windows yang diperlukan, dan mengunduh distribusi **Ubuntu** secara default.

> [!NOTE]
> Jika Anda sudah pernah menginstal WSL sebelumnya dan ingin memastikan versi WSL adalah WSL 2, Anda dapat mengetikkan perintah \`wsl --set-default-version 2\` di PowerShell.

## Langkah 2: Restart Komputer
Setelah proses instalasi selesai, Anda **harus** merestart komputer Anda untuk menyelesaikan instalasi.

## Langkah 3: Konfigurasi User & Password
Setelah restart, jendela Ubuntu terminal akan otomatis terbuka. Jika tidak, cari "Ubuntu" di Start Menu.
Tunggu beberapa menit sampai proses inisialisasi selesai. Anda akan diminta memasukkan:
1. **Enter new UNIX username**: Masukkan username Anda (gunakan huruf kecil tanpa spasi, misal: \`steve\` atau \`lksstudent\`).
2. **New password**: Ketik sandi baru Anda (catatan: karakter sandi *tidak akan terlihat* di layar saat diketik demi keamanan, ketik saja lalu tekan Enter).
3. **Retype new password**: Ulangi sandi Anda.

## Langkah 4: Update Sistem
Setelah masuk ke terminal Ubuntu, lakukan pembaruan sistem dengan menjalankan perintah:

\`\`\`bash
sudo apt update && sudo apt upgrade -y
\`\`\`

Selamat! WSL 2 Ubuntu Anda sekarang sudah siap digunakan untuk belajar perintah-perintah Linux dasar!`
  },
  'perintah-dasar-linux': {
    title: 'Perintah Dasar Linux (Basic Commands)',
    category: 'Linux Basic',
    difficulty: 'Basic',
    created_at: '2026-06-03T12:10:00Z',
    author: 'Darmajaya Cyber Security Club',
    content: `# Belajar Perintah Dasar Linux

Untuk menguasai LKS Bidang IT Network Systems Administration atau Cyber Security, menguasai CLI (Command Line Interface) Linux adalah hal yang **wajib**. Berikut adalah perintah-perintah dasar yang harus Anda kuasai di terminal Ubuntu Anda.

## 1. Navigasi Direktori

### \`pwd\` (Print Working Directory)
Digunakan untuk mengetahui di direktori (folder) mana Anda berada saat ini.
\`\`\`bash
pwd
# Output contoh: /home/steve
\`\`\`

### \`ls\` (List)
Digunakan untuk melihat isi dari direktori.
- \`ls\` : Melihat file biasa.
- \`ls -l\` : Melihat detail file (permissions, owner, size).
- \`ls -a\` : Melihat semua file termasuk file tersembunyi (file berawalan titik seperti \`.bashrc\`).
\`\`\`bash
ls -la
\`\`\`

### \`cd\` (Change Directory)
Digunakan untuk berpindah folder.
- \`cd nama_folder\` : Masuk ke folder tujuan.
- \`cd ..\` : Naik satu tingkat ke folder di atasnya.
- \`cd ~\` : Kembali ke folder home pengguna.
\`\`\`bash
cd /var/www/html
\`\`\`

## 2. Manajemen File dan Direktori

### \`mkdir\` (Make Directory)
Digunakan untuk membuat folder baru.
\`\`\`bash
mkdir LKS-Project
\`\`\`

### \`touch\`
Digunakan untuk membuat file kosong baru.
\`\`\`bash
touch script.sh
\`\`\`

### \`cp\` (Copy)
Digunakan untuk menyalin file atau folder.
- \`cp file.txt tujuan/\` : Menyalin file ke folder tujuan.
- \`cp -r folder_asal/ folder_tujuan/\` : Menyalin folder beserta seluruh isinya.
\`\`\`bash
cp script.sh backup_script.sh
\`\`\`

### \`mv\` (Move / Rename)
Digunakan untuk memindahkan file atau mengganti nama file.
\`\`\`bash
mv backup_script.sh /tmp/    # Memindahkan file
mv script.sh main.sh         # Mengubah nama file
\`\`\`

### \`rm\` (Remove)
Digunakan untuk menghapus file atau folder.
- \`rm file.txt\` : Menghapus file.
- \`rm -rf nama_folder\` : Menghapus folder beserta isinya secara paksa (hati-hati!).
\`\`\`bash
rm main.sh
\`\`\``
  }
};

// Custom Simple Markdown Renderer
function MarkdownRenderer({ content }) {
  if (!content) return null;

  const [copiedId, setCopiedId] = useState(null);

  const copyToClipboard = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const lines = content.split('\n');
  const renderedElements = [];
  let inCodeBlock = false;
  let codeContent = [];
  let codeLang = '';
  let keyCounter = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Handle fenced code blocks
    if (line.startsWith('```')) {
      if (inCodeBlock) {
        // End of code block
        inCodeBlock = false;
        const codeText = codeContent.join('\n');
        const currentBlockId = `code-${keyCounter++}`;
        const isCopied = copiedId === currentBlockId;
        
        renderedElements.push(
          <div key={currentBlockId} className="markdown-code-block-wrapper">
            <div className="code-block-header">
              <span className="code-lang">{codeLang || 'text'}</span>
              <button
                className="btn-copy-code"
                onClick={() => copyToClipboard(codeText, currentBlockId)}
              >
                {isCopied ? <Check size={14} className="text-gradient-cyan" /> : <Copy size={14} />}
                <span>{isCopied ? 'Tersalin' : 'Salin'}</span>
              </button>
            </div>
            <pre className="markdown-pre">
              <code>{codeText}</code>
            </pre>
          </div>
        );
        codeContent = [];
        codeLang = '';
      } else {
        // Start of code block
        inCodeBlock = true;
        codeLang = line.slice(3).trim();
      }
      continue;
    }

    if (inCodeBlock) {
      codeContent.push(line);
      continue;
    }

    // Handle Alerts (> [!NOTE] or > [!IMPORTANT])
    if (line.startsWith('>')) {
      let alertContent = line.slice(1).trim();
      let alertType = 'note';
      
      if (alertContent.startsWith('[!NOTE]')) {
        alertType = 'note';
        alertContent = alertContent.slice(7).trim();
      } else if (alertContent.startsWith('[!IMPORTANT]')) {
        alertType = 'important';
        alertContent = alertContent.slice(12).trim();
      } else if (alertContent.startsWith('[!WARNING]')) {
        alertType = 'warning';
        alertContent = alertContent.slice(10).trim();
      }

      // Check if next lines are also part of the quote
      while (i + 1 < lines.length && lines[i + 1].startsWith('>')) {
        i++;
        alertContent += '\n' + lines[i].slice(1).trim();
      }

      renderedElements.push(
        <div key={keyCounter++} className={`markdown-alert alert-${alertType}`}>
          <AlertCircle size={18} className="alert-icon" />
          <div className="alert-text">{parseInlineMarkdown(alertContent)}</div>
        </div>
      );
      continue;
    }

    // Handle Block Images
    if (line.startsWith('![') && line.endsWith(')')) {
      const altStart = 2;
      const altEnd = line.indexOf(']');
      const urlStart = line.indexOf('(') + 1;
      const urlEnd = line.length - 1;

      if (altEnd !== -1 && urlStart !== 0) {
        const alt = line.substring(altStart, altEnd);
        const url = line.substring(urlStart, urlEnd);
        renderedElements.push(
          <div key={keyCounter++} className="markdown-image-wrapper">
            <img src={url} alt={alt} className="markdown-img" />
            {alt && <span className="markdown-img-caption">{alt}</span>}
          </div>
        );
        continue;
      }
    }

    // Handle Headings
    if (line.startsWith('# ')) {
      renderedElements.push(<h1 key={keyCounter++} className="md-h1">{parseInlineMarkdown(line.slice(2))}</h1>);
      continue;
    }
    if (line.startsWith('## ')) {
      renderedElements.push(<h2 key={keyCounter++} className="md-h2">{parseInlineMarkdown(line.slice(3))}</h2>);
      continue;
    }
    if (line.startsWith('### ')) {
      renderedElements.push(<h3 key={keyCounter++} className="md-h3">{parseInlineMarkdown(line.slice(4))}</h3>);
      continue;
    }

    // Handle Lists
    if (line.startsWith('- ') || line.startsWith('* ')) {
      renderedElements.push(<li key={keyCounter++} className="md-li">{parseInlineMarkdown(line.slice(2))}</li>);
      continue;
    }
    if (/^\d+\.\s/.test(line)) {
      const contentIndex = line.indexOf('.') + 1;
      renderedElements.push(<li key={keyCounter++} className="md-li md-ol-li">{parseInlineMarkdown(line.slice(contentIndex).trim())}</li>);
      continue;
    }

    // Empty Lines
    if (line.trim() === '') {
      renderedElements.push(<div key={keyCounter++} className="md-spacer" />);
      continue;
    }

    // Regular paragraphs
    renderedElements.push(<p key={keyCounter++} className="md-p">{parseInlineMarkdown(line)}</p>);
  }

  return <div className="markdown-content">{renderedElements}</div>;
}

// Simple Inline Parser (handles **bold** and `code`)
function parseInlineMarkdown(text) {
  if (!text) return '';

  // Process bold: **text** -> <strong>text</strong>
  // Process code: `code` -> <code>code</code>
  const parts = [];
  let tempText = text;
  let id = 0;

  // We loop to parse code segments and bold segments
  const regex = /(\*\*.*?\*\*|`.*?`)/g;
  const splitParts = tempText.split(regex);

  return splitParts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={index} className="inline-code">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

export default function ModuleDetail() {
  const { slug } = useParams();
  const [module, setModule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchModuleDetail() {
      try {
        const { data, error } = await supabase
          .from('modules')
          .select('*, profiles(full_name)')
          .eq('slug', slug)
          .single();

        if (error || !data) {
          console.warn('Modul tidak ditemukan di Supabase, mencari di data local fallback...');
          if (MOCK_MODULE_CONTENTS[slug]) {
            setModule(MOCK_MODULE_CONTENTS[slug]);
          } else {
            setError('Modul tidak ditemukan.');
          }
        } else {
          // Format output to match local schema
          setModule({
            title: data.title,
            category: data.category,
            difficulty: data.difficulty,
            created_at: data.created_at,
            author: data.profiles?.full_name || 'Admin',
            content: data.content,
          });
        }
      } catch (err) {
        console.error('Fetch error, using fallback:', err);
        if (MOCK_MODULE_CONTENTS[slug]) {
          setModule(MOCK_MODULE_CONTENTS[slug]);
        } else {
          setError('Modul gagal dimuat.');
        }
      } finally {
        setLoading(false);
      }
    }
    fetchModuleDetail();
  }, [slug]);

  if (loading) {
    return (
      <div className="module-detail-page container loading-container">
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Memuat modul...</p>
        </div>
      </div>
    );
  }

  if (error || !module) {
    return (
      <div className="module-detail-page container">
        <div className="error-card glass">
          <h2>Modul Tidak Ditemukan</h2>
          <p>{error || 'Materi pembelajaran yang Anda cari tidak tersedia.'}</p>
          <Link to="/modules" className="btn btn-primary">
            <ChevronLeft size={16} />
            <span>Kembali ke Daftar Modul</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="module-detail-page container">
      <Link to="/modules" className="back-link">
        <ChevronLeft size={16} />
        <span>Kembali ke Modul</span>
      </Link>

      <article className="module-article glass">
        <header className="article-header">
          <div className="meta-badges">
            <span className={`badge badge-${module.difficulty.toLowerCase()}`}>{module.difficulty}</span>
            <span className="badge-category">{module.category}</span>
          </div>
          <h1 className="article-title">{module.title}</h1>
          
          <div className="article-meta">
            <div className="meta-item">
              <User size={14} />
              <span>{module.author}</span>
            </div>
            <div className="meta-item">
              <Calendar size={14} />
              <span>{new Date(module.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
            </div>
          </div>
        </header>

        <div className="article-divider" />

        <div className="article-content">
          <MarkdownRenderer content={module.content} />
        </div>
      </article>

      <style>{`
        .module-detail-page {
          padding-top: 2rem;
          max-width: 900px;
        }

        .back-link {
          display: inline-flex;
          align-items: center;
          gap: 0.25rem;
          color: var(--text-muted);
          text-decoration: none;
          font-weight: 500;
          margin-bottom: 2rem;
          transition: var(--transition);
        }

        .back-link:hover {
          color: var(--primary);
        }

        .module-article {
          padding: 3rem;
          background: rgba(18, 20, 32, 0.4) !important;
        }

        .article-header {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .meta-badges {
          display: flex;
          align-items: center;
          gap: 0.75rem;
        }

        .badge-category {
          color: var(--primary);
          font-weight: 600;
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .article-title {
          font-size: 2.5rem;
          font-weight: 800;
          line-height: 1.25;
          letter-spacing: -0.01em;
        }

        .article-meta {
          display: flex;
          gap: 1.5rem;
          color: var(--text-muted);
          font-size: 0.9rem;
        }

        .meta-item {
          display: flex;
          align-items: center;
          gap: 0.4rem;
        }

        .article-divider {
          height: 1px;
          background: var(--border-color);
          margin: 2rem 0;
        }

        /* Markdown Styles */
        .markdown-content {
          font-size: 1.05rem;
          color: #e2e8f0;
        }

        .md-h1 {
          font-size: 2rem;
          font-weight: 700;
          margin: 2.5rem 0 1.5rem 0;
          color: var(--text-main);
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 0.5rem;
        }

        .md-h2 {
          font-size: 1.5rem;
          font-weight: 700;
          margin: 2rem 0 1rem 0;
          color: var(--text-main);
        }

        .md-h3 {
          font-size: 1.25rem;
          font-weight: 700;
          margin: 1.5rem 0 0.75rem 0;
          color: var(--text-main);
        }

        .md-p {
          margin-bottom: 1.25rem;
          line-height: 1.8;
        }

        .md-li {
          margin-bottom: 0.5rem;
          margin-left: 1.5rem;
          line-height: 1.7;
        }

        .md-ol-li {
          list-style-type: decimal;
        }

        .md-spacer {
          height: 1rem;
        }

        .inline-code {
          background: rgba(255, 255, 255, 0.08);
          color: #00f2fe;
          padding: 0.2rem 0.4rem;
          border-radius: 4px;
          font-size: 0.9em;
        }

        /* Code Blocks */
        .markdown-code-block-wrapper {
          background: #020204;
          border: 1px solid var(--border-color);
          border-radius: 8px;
          margin: 1.5rem 0;
          overflow: hidden;
        }

        .code-block-header {
          background: #0d0e14;
          padding: 0.5rem 1rem;
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid rgba(255, 255, 255, 0.05);
        }

        .code-lang {
          font-size: 0.75rem;
          color: var(--text-muted);
          font-weight: 600;
          text-transform: uppercase;
        }

        .btn-copy-code {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 0.3rem;
          font-size: 0.75rem;
          font-family: inherit;
          transition: var(--transition);
          padding: 0.25rem 0.5rem;
          border-radius: 4px;
        }

        .btn-copy-code:hover {
          color: var(--text-main);
          background: rgba(255, 255, 255, 0.05);
        }

        .markdown-pre {
          padding: 1.25rem;
          overflow-x: auto;
          font-size: 0.9rem;
          line-height: 1.5;
          margin: 0;
        }

        .markdown-pre code {
          color: #e2e8f0;
        }

        /* Alerts */
        .markdown-alert {
          display: flex;
          gap: 0.75rem;
          padding: 1rem 1.25rem;
          border-radius: 8px;
          margin: 1.5rem 0;
          font-size: 0.95rem;
        }

        .alert-note {
          background: rgba(0, 242, 254, 0.08);
          border-left: 4px solid var(--primary);
          color: #e2e8f0;
        }

        .alert-note .alert-icon {
          color: var(--primary);
        }

        .alert-important {
          background: rgba(255, 56, 56, 0.08);
          border-left: 4px solid var(--secondary);
          color: #e2e8f0;
        }

        .alert-important .alert-icon {
          color: var(--secondary);
        }

        .alert-warning {
          background: rgba(245, 158, 11, 0.08);
          border-left: 4px solid #f59e0b;
          color: #e2e8f0;
        }

        .alert-warning .alert-icon {
          color: #f59e0b;
        }

        .markdown-image-wrapper {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 0.5rem;
          margin: 2rem 0;
          width: 100%;
        }

        .markdown-img {
          max-width: 100%;
          height: auto;
          border-radius: 8px;
          border: 1px solid var(--border-color);
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.4);
        }

        .markdown-img-caption {
          font-size: 0.8rem;
          color: var(--text-muted);
          font-style: italic;
        }

        .error-card {
          text-align: center;
          padding: 4rem 2rem;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 1.5rem;
          background: rgba(18, 20, 32, 0.4) !important;
        }

        @media (max-width: 768px) {
          .module-article {
            padding: 1.5rem;
          }
          .article-title {
            font-size: 1.8rem;
          }
        }
      `}</style>
    </div>
  );
}
