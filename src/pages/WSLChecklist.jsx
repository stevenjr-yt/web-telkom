import { useState, useEffect } from 'react';
import { CheckSquare, Square, RefreshCw, CheckCircle, Award, Terminal } from 'lucide-react';

const CHECKLIST_ITEMS = [
  {
    id: 'install-kali',
    category: '1. Instalasi Kali Linux',
    title: 'Jalankan Perintah Instalasi Kali',
    description: 'Buka PowerShell sebagai Administrator (klik kanan -> Run as Administrator), lalu ketikkan perintah: `wsl --install -d kali-linux` dan tekan Enter.'
  },
  {
    id: 'reboot-pc',
    category: '1. Instalasi Kali Linux',
    title: 'Restart Komputer Anda',
    description: 'Nyalakan ulang (reboot) laptop atau PC Anda untuk menyelesaikan pengaktifan modul Virtual Machine Platform Windows.'
  },
  {
    id: 'open-kali',
    category: '2. Setup Awal Kali Linux',
    title: 'Buka Aplikasi Kali Linux',
    description: 'Setelah komputer menyala kembali, buka menu Start Windows, cari "Kali Linux", lalu klik untuk membuka terminal Kali Linux.'
  },
  {
    id: 'unix-user',
    category: '2. Setup Awal Kali Linux',
    title: 'Buat Username dan Password UNIX',
    description: 'Tunggu proses inisialisasi selesai. Saat diminta "Enter new UNIX username", masukkan username Anda (huruf kecil semua, contoh: `kaliadmin`). Kemudian ketikkan password Anda (catatan: karakter password tidak akan terlihat saat diketik, tekan Enter setelah selesai).'
  },
  {
    id: 'kali-update',
    category: '3. Update Sistem & Paket',
    title: 'Lakukan Update dan Upgrade',
    description: 'Jalankan perintah pembaruan repositori dan paket dengan mengetik: `sudo apt update && sudo apt upgrade -y` lalu masukkan password UNIX yang baru Anda buat.'
  },
  {
    id: 'kali-desktop',
    category: '4. Setup GUI Desktop (Opsional)',
    title: 'Instal Win-KeX (Kali Desktop GUI)',
    description: 'Untuk mendapatkan tampilan desktop GUI Kali Linux di Windows, ketik perintah: `sudo apt install kali-win-kex -y`. Proses ini memerlukan beberapa menit.'
  },
  {
    id: 'run-kex',
    category: '4. Setup GUI Desktop (Opsional)',
    title: 'Jalankan Desktop GUI',
    description: 'Setelah Win-KeX terinstal, jalankan perintah `kex --esm --sound` di terminal untuk membuka desktop GUI Kali Linux dengan suara!'
  }
];

export default function WSLChecklist() {
  const [checkedItems, setCheckedItems] = useState({});

  useEffect(() => {
    const saved = localStorage.getItem('wsl_kali_progress');
    if (saved) {
      try {
        setCheckedItems(JSON.parse(saved));
      } catch (e) {
        console.error('Error loading checklist progress:', e);
      }
    }
  }, []);

  const toggleItem = (id) => {
    const updated = {
      ...checkedItems,
      [id]: !checkedItems[id]
    };
    setCheckedItems(updated);
    localStorage.setItem('wsl_kali_progress', JSON.stringify(updated));
  };

  const resetChecklist = () => {
    if (window.confirm('Apakah Anda yakin ingin mengulang semua checklist dari awal?')) {
      setCheckedItems({});
      localStorage.removeItem('wsl_kali_progress');
    }
  };

  const totalCount = CHECKLIST_ITEMS.length;
  const checkedCount = Object.values(checkedItems).filter(Boolean).length;
  const progressPercentage = Math.round((checkedCount / totalCount) * 100);

  // Group items by category
  const categories = {};
  CHECKLIST_ITEMS.forEach((item) => {
    if (!categories[item.category]) {
      categories[item.category] = [];
    }
    categories[item.category].push(item);
  });

  return (
    <div className="checklist-page container">
      <header className="page-header">
        <h1 className="text-gradient-cyan">Kali Linux WSL Installation Checklist</h1>
        <p>Panduan terstruktur mengaktifkan Kali Linux di dalam Windows Subsystem for Linux (WSL) untuk persiapan LKS.</p>
      </header>

      {/* Progress Card */}
      <div className="progress-card glass">
        <div className="progress-info">
          <div className="progress-details">
            <span className="percentage">{progressPercentage}%</span>
            <span className="counts">{checkedCount} dari {totalCount} Selesai</span>
          </div>
          <button className="btn btn-secondary btn-reset" onClick={resetChecklist}>
            <RefreshCw size={14} />
            <span>Reset</span>
          </button>
        </div>
        <div className="progress-bar-wrapper">
          <div className="progress-bar-fill" style={{ width: `${progressPercentage}%` }}></div>
        </div>
        {progressPercentage === 100 && (
          <div className="completion-badge animate-pulse">
            <CheckCircle size={18} />
            <span>Keren! Lingkungan Kali Linux WSL Anda sudah siap tempur untuk LKS Lampung! 🐉</span>
          </div>
        )}
      </div>

      {/* Checklist Sections */}
      <div className="checklist-sections">
        {Object.entries(categories).map(([categoryName, items]) => (
          <div key={categoryName} className="category-section">
            <h2 className="category-title">{categoryName}</h2>
            <div className="checklist-items">
              {items.map((item) => {
                const isChecked = !!checkedItems[item.id];
                return (
                  <div
                    key={item.id}
                    className={`checklist-item glass ${isChecked ? 'completed' : ''}`}
                    onClick={() => toggleItem(item.id)}
                  >
                    <div className="item-checkbox">
                      {isChecked ? (
                        <CheckSquare className="checkbox-icon checked text-gradient-cyan" size={24} />
                      ) : (
                        <Square className="checkbox-icon" size={24} />
                      )}
                    </div>
                    <div className="item-details">
                      <h3>{item.title}</h3>
                      <p>{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <style>{`
        .checklist-page {
          padding-top: 3rem;
          max-width: 800px;
          min-height: 80vh;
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
        }

        /* Progress Card */
        .progress-card {
          padding: 2rem;
          margin-bottom: 3rem;
          background: rgba(18, 20, 32, 0.45) !important;
        }

        .progress-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 1rem;
        }

        .progress-details {
          display: flex;
          align-items: baseline;
          gap: 0.75rem;
        }

        .percentage {
          font-size: 2.5rem;
          font-weight: 800;
          color: var(--primary);
          line-height: 1;
        }

        .counts {
          color: var(--text-muted);
          font-weight: 500;
        }

        .btn-reset {
          padding: 0.4rem 0.8rem;
          font-size: 0.8rem;
          gap: 0.3rem;
        }

        .progress-bar-wrapper {
          height: 10px;
          background: rgba(255, 255, 255, 0.05);
          border-radius: 9999px;
          overflow: hidden;
          margin-bottom: 1rem;
        }

        .progress-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, var(--primary), var(--accent));
          border-radius: 9999px;
          transition: width 0.4s ease-out;
        }

        .completion-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(16, 185, 129, 0.2);
          color: #10b981;
          padding: 0.75rem 1rem;
          border-radius: 8px;
          font-size: 0.9rem;
          font-weight: 600;
        }

        /* Checklist Items */
        .checklist-sections {
          display: flex;
          flex-direction: column;
          gap: 2.5rem;
        }

        .category-section {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .category-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-muted);
          border-bottom: 1px solid var(--border-color);
          padding-bottom: 0.5rem;
        }

        .checklist-items {
          display: flex;
          flex-direction: column;
          gap: 1rem;
        }

        .checklist-item {
          display: flex;
          gap: 1.25rem;
          padding: 1.5rem;
          align-items: flex-start;
          cursor: pointer;
          background: rgba(18, 20, 32, 0.3) !important;
        }

        .checklist-item:hover {
          background: rgba(26, 29, 46, 0.5) !important;
        }

        .checklist-item.completed {
          border-color: rgba(0, 242, 254, 0.3);
          background: rgba(0, 242, 254, 0.02) !important;
        }

        .item-checkbox {
          flex-shrink: 0;
          margin-top: 0.15rem;
        }

        .checkbox-icon {
          color: var(--text-muted);
        }

        .checkbox-icon.checked {
          color: var(--primary);
        }

        .item-details h3 {
          font-size: 1.15rem;
          font-weight: 700;
          margin-bottom: 0.25rem;
        }

        .checklist-item.completed .item-details h3 {
          text-decoration: line-through;
          color: var(--text-muted);
        }

        .item-details p {
          color: var(--text-muted);
          font-size: 0.95rem;
          line-height: 1.5;
        }
      `}</style>
    </div>
  );
}
