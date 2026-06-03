import { useState, useEffect } from 'react';
import { CheckSquare, Square, RefreshCw, CheckCircle, HelpCircle, HardDrive, Info } from 'lucide-react';

const CHECKLIST_ITEMS = [
  {
    id: 'bios-virt',
    category: '1. Prasyarat BIOS',
    title: 'Aktifkan Virtualisasi CPU di BIOS',
    description: 'Nyalakan PC Anda, masuk ke BIOS (tekan F2/F12/Del), cari pengaturan Intel VT-x atau AMD-V, lalu ubah ke Enabled.'
  },
  {
    id: 'win-version',
    category: '1. Prasyarat BIOS',
    title: 'Cek Versi Windows',
    description: 'Tekan Win + R, ketik "winver" dan tekan Enter. Pastikan OS Anda Windows 10 (Build 19041+) atau Windows 11.'
  },
  {
    id: 'enable-wsl-cmd',
    category: '2. Aktivasi Fitur',
    title: 'Jalankan Perintah Instalasi WSL',
    description: 'Buka PowerShell sebagai Administrator, ketik perintah `wsl --install` lalu tekan Enter.'
  },
  {
    id: 'reboot-pc',
    category: '2. Aktivasi Fitur',
    title: 'Restart / Reboot PC',
    description: 'Nyalakan ulang komputer Anda untuk menyelesaikan pemasangan driver virtual machine platform dan subsystem linux.'
  },
  {
    id: 'open-ubuntu',
    category: '3. Konfigurasi Awal',
    title: 'Buka Distro Ubuntu',
    description: 'Setelah restart, cari "Ubuntu" di menu Start Windows dan buka aplikasinya untuk inisialisasi awal.'
  },
  {
    id: 'setup-user',
    category: '3. Konfigurasi Awal',
    title: 'Buat Username dan Password UNIX',
    description: 'Ketik username baru Anda (huruf kecil semua) dan password. Ingat! Sandi tidak akan muncul di layar saat diketik.'
  },
  {
    id: 'apt-update',
    category: '4. Pemeliharaan & Update',
    title: 'Update & Upgrade Repositori',
    description: 'Di terminal Ubuntu Anda, ketik `sudo apt update && sudo apt upgrade -y` untuk memperbarui semua paket ke versi terbaru.'
  },
  {
    id: 'install-win-terminal',
    category: '4. Pemeliharaan & Update',
    title: 'Install Windows Terminal (Sangat Direkomendasikan)',
    description: 'Buka Microsoft Store, cari dan instal "Windows Terminal" untuk tab terminal yang rapi dan performa rendering lebih cepat.'
  }
];

export default function WSLChecklist() {
  const [checkedItems, setCheckedItems] = useState({});

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('wsl_checklist_progress');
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
    localStorage.setItem('wsl_checklist_progress', JSON.stringify(updated));
  };

  const resetChecklist = () => {
    if (window.confirm('Apakah Anda yakin ingin mengulang semua checklist dari awal?')) {
      setCheckedItems({});
      localStorage.removeItem('wsl_checklist_progress');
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
        <h1 className="text-gradient-cyan">WSL 2 Installation Checklist</h1>
        <p>Gunakan checklist interaktif ini untuk memantau proses instalasi WSL Anda. Progress disimpan otomatis.</p>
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
          <div className="completion-badge">
            <CheckCircle size={18} />
            <span>Selamat! WSL 2 Ubuntu Anda sudah siap 100% untuk LKS.</span>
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
