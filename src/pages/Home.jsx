import { Link } from 'react-router-dom';
import { Shield, BookOpen, Terminal, CheckSquare, Award, ArrowRight, Zap, Code } from 'lucide-react';

export default function Home() {
  return (
    <div className="home-page">
      {/* Hero Section */}
      <header className="hero container">
        <div className="hero-content glass pulse-glow">
          <div className="collaboration-badge">
            <span className="badge badge-basic">Darmajaya Cyber Security Club</span>
            <span className="badge-connect">×</span>
            <span className="badge badge-advanced" style={{ background: 'rgba(255,56,56,0.1)', color: '#ff3838', borderColor: 'rgba(255,56,56,0.2)' }}>SMK Telkom Lampung</span>
          </div>
          
          <h1 className="hero-title">
            Kuasai <span className="text-gradient-cyan">Linux CLI</span> & <span className="text-gradient-red">WSL</span> <br />
            Untuk Persiapan <span className="text-gradient-cyber">LKS Provinsi Lampung</span>
          </h1>
          
          <p className="hero-desc">
            Portal pembelajaran kolaboratif eksklusif untuk membimbing siswa SMK Telkom Lampung menguasai
            sistem administrasi Linux dari dasar hingga tingkat kompetisi LKS. Mulai petualangan belajarmu sekarang!
          </p>
          
          <div className="hero-actions">
            <Link to="/modules" className="btn btn-primary btn-large">
              <span>Mulai Belajar Modul</span>
              <BookOpen size={18} />
            </Link>
            <Link to="/terminal" className="btn btn-secondary btn-large">
              <span>Coba Terminal Linux</span>
              <Terminal size={18} />
            </Link>
          </div>
        </div>
      </header>

      {/* Feature Grid */}
      <section className="features container">
        <h2 className="section-title text-gradient-cyan">Fitur Utama Platform</h2>
        <div className="features-grid">
          
          <div className="feature-card glass">
            <div className="feature-icon-wrapper cyan">
              <BookOpen size={24} className="feature-icon" />
            </div>
            <h3>Modul Terstruktur</h3>
            <p>Daftar modul pembelajaran LKS terlengkap dari dasar setup WSL, basic CLI command, konfigurasi jaringan, hingga security hardening.</p>
            <Link to="/modules" className="feature-link">
              <span>Buka Modul</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="feature-card glass">
            <div className="feature-icon-wrapper purple">
              <Terminal size={24} className="feature-icon" />
            </div>
            <h3>Terminal Linux Simulator</h3>
            <p>Langsung praktikkan perintah Linux dasar (`ls`, `cd`, `mkdir`, dsb.) di simulator terminal interaktif kami sebelum mencoba di WSL asli.</p>
            <Link to="/terminal" className="feature-link">
              <span>Buka Terminal</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="feature-card glass">
            <div className="feature-icon-wrapper red">
              <CheckSquare size={24} className="feature-icon" />
            </div>
            <h3>WSL Setup Checklist</h3>
            <p>Panduan checklist instalasi WSL 2 langkah-demi-langkah yang interaktif. Simpan progress instalasimu agar tidak bingung.</p>
            <Link to="/checklist" className="feature-link">
              <span>Buka Checklist</span>
              <ArrowRight size={16} />
            </Link>
          </div>

        </div>
      </section>

      {/* LKS Lampung Prep Section */}
      <section className="lks-prep container">
        <div className="lks-grid glass">
          <div className="lks-text">
            <div className="prep-badge">
              <Award size={18} className="text-gradient-red" />
              <span>Persiapan LKS Lampung 2026</span>
            </div>
            <h2>Mengapa Harus Menguasai Linux & WSL?</h2>
            <p>
              Pada ajang <strong>Lomba Kompetensi Siswa (LKS)</strong> tingkat Provinsi Lampung khususnya bidang lomba 
              <em> IT Network Systems Administration</em> dan <em>Cyber Security</em>, Linux merupakan sistem operasi utama 
              yang digunakan untuk men-deploy server, routing, firewalls, dan melakukan penetration testing.
            </p>
            <div className="prep-points">
              <div className="prep-point">
                <Zap size={16} className="point-icon text-gradient-cyan" />
                <span><strong>Efisien</strong>: WSL memungkinkan Anda menjalankan ekosistem Linux Ubuntu di dalam Windows tanpa dual-boot.</span>
              </div>
              <div className="prep-point">
                <Code size={16} className="point-icon text-gradient-cyan" />
                <span><strong>Praktis</strong>: Belajar scripting, administrasi server, dan konfigurasi jaringan dalam satu layar kerja.</span>
              </div>
            </div>
          </div>
          <div className="lks-visual">
            <div className="terminal-preview glass">
              <div className="terminal-header">
                <span className="dot dot-red"></span>
                <span className="dot dot-yellow"></span>
                <span className="dot dot-green"></span>
                <span className="terminal-title">lks-student@smktelkom:~</span>
              </div>
              <div className="terminal-body">
                <p className="line"><span className="prompt">lks-student@smktelkom:~$</span> sudo apt update</p>
                <p className="line-output">[sudo] password for lks-student: **********</p>
                <p className="line-output">Hit:1 http://archive.ubuntu.com/ubuntu noble InRelease</p>
                <p className="line-output">Get:2 http://security.ubuntu.com/ubuntu noble-security InRelease [126 kB]</p>
                <p className="line-output">Reading package lists... Done</p>
                <p className="line"><span className="prompt">lks-student@smktelkom:~$</span> echo "LKS LAMPUNG GO GOLD!"</p>
                <p className="line-output text-gradient-cyan" style={{fontWeight: 'bold'}}>LKS LAMPUNG GO GOLD!</p>
                <p className="line"><span className="prompt">lks-student@smktelkom:~$</span> <span className="cursor">_</span></p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <style>{`
        .home-page {
          display: flex;
          flex-direction: column;
          gap: 6rem;
          padding-top: 2rem;
        }

        /* Hero */
        .hero {
          text-align: center;
        }

        .hero-content {
          padding: 4rem 2rem;
          max-width: 900px;
          margin: 0 auto;
          background: rgba(18, 20, 32, 0.45) !important;
          border-radius: 30px !important;
        }

        .collaboration-badge {
          display: inline-flex;
          align-items: center;
          gap: 0.5rem;
          margin-bottom: 2rem;
          background: rgba(255, 255, 255, 0.03);
          padding: 0.4rem 0.8rem;
          border-radius: 30px;
          border: 1px solid var(--border-color);
        }

        .badge-connect {
          color: var(--text-muted);
          font-weight: bold;
          font-size: 0.9rem;
        }

        .hero-title {
          font-size: 3rem;
          font-weight: 800;
          line-height: 1.2;
          margin-bottom: 1.5rem;
          letter-spacing: -0.02em;
        }

        .hero-desc {
          font-size: 1.15rem;
          color: var(--text-muted);
          max-width: 750px;
          margin: 0 auto 2.5rem auto;
          line-height: 1.7;
        }

        .hero-actions {
          display: flex;
          justify-content: center;
          gap: 1.5rem;
          flex-wrap: wrap;
        }

        .btn-large {
          padding: 0.9rem 2rem;
          font-size: 1.05rem;
          border-radius: 12px;
        }

        /* Features */
        .section-title {
          font-size: 2rem;
          font-weight: 700;
          text-align: center;
          margin-bottom: 3rem;
        }

        .features-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
          gap: 2rem;
        }

        .feature-card {
          padding: 2.5rem 2rem;
          display: flex;
          flex-direction: column;
          gap: 1rem;
          background: rgba(18, 20, 32, 0.4) !important;
        }

        .feature-icon-wrapper {
          width: 54px;
          height: 54px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 0.5rem;
        }

        .feature-icon-wrapper.cyan {
          background: rgba(0, 242, 254, 0.1);
          border: 1px solid rgba(0, 242, 254, 0.2);
          color: var(--primary);
        }

        .feature-icon-wrapper.purple {
          background: rgba(157, 78, 221, 0.1);
          border: 1px solid rgba(157, 78, 221, 0.2);
          color: var(--accent);
        }

        .feature-icon-wrapper.red {
          background: rgba(255, 56, 56, 0.1);
          border: 1px solid rgba(255, 56, 56, 0.2);
          color: var(--secondary);
        }

        .feature-card h3 {
          font-size: 1.35rem;
          font-weight: 700;
        }

        .feature-card p {
          color: var(--text-muted);
          font-size: 0.95rem;
          line-height: 1.6;
          flex-grow: 1;
        }

        .feature-link {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          color: var(--primary);
          text-decoration: none;
          font-weight: 600;
          font-size: 0.95rem;
          transition: var(--transition);
          margin-top: 0.5rem;
          width: fit-content;
        }

        .feature-link:hover {
          color: white;
          gap: 0.75rem;
        }

        /* LKS Prep Section */
        .lks-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 3rem;
          padding: 3.5rem;
          align-items: center;
          background: rgba(18, 20, 32, 0.3) !important;
        }

        .prep-badge {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.85rem;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--text-muted);
          margin-bottom: 1rem;
        }

        .lks-text h2 {
          font-size: 2.2rem;
          font-weight: 800;
          line-height: 1.3;
          margin-bottom: 1.5rem;
        }

        .lks-text p {
          color: var(--text-muted);
          margin-bottom: 2rem;
          font-size: 1.05rem;
        }

        .prep-points {
          display: flex;
          flex-direction: column;
          gap: 1.25rem;
        }

        .prep-point {
          display: flex;
          gap: 0.75rem;
          align-items: flex-start;
          font-size: 0.95rem;
        }

        .point-icon {
          flex-shrink: 0;
          margin-top: 0.2rem;
        }

        /* Terminal Preview */
        .terminal-preview {
          background: #020204 !important;
          border-radius: 12px;
          border-color: rgba(255,255,255,0.05) !important;
          overflow: hidden;
          font-family: 'JetBrains Mono', monospace;
          box-shadow: 0 20px 40px rgba(0,0,0,0.6);
        }

        .terminal-header {
          background: #0d0e14;
          padding: 0.75rem 1rem;
          display: flex;
          align-items: center;
          gap: 0.5rem;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }

        .dot {
          width: 12px;
          height: 12px;
          border-radius: 50%;
          display: inline-block;
        }

        .dot-red { background: #ff5f56; }
        .dot-yellow { background: #ffbd2e; }
        .dot-green { background: #27c93f; }

        .terminal-title {
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-left: 1rem;
        }

        .terminal-body {
          padding: 1.5rem;
          font-size: 0.85rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .prompt {
          color: #27c93f;
        }

        .line-output {
          color: #a9b1d6;
        }

        .cursor {
          background: var(--primary);
          animation: blink 1s step-end infinite;
          padding: 0 2px;
        }

        @keyframes blink {
          from, to { background: transparent; }
          50% { background: var(--primary); }
        }

        @media (max-width: 992px) {
          .lks-grid {
            grid-template-columns: 1fr;
            padding: 2rem;
          }
          .hero-title {
            font-size: 2.25rem;
          }
        }
      `}</style>
    </div>
  );
}
