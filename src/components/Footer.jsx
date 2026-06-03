import { Shield } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer glass">
      <div className="container footer-container">
        <div className="footer-brand">
          <div className="brand-logo">
            <Shield className="logo-icon text-gradient-cyan" />
            <span className="logo-text">Darmajaya Cyber Security × SMK Telkom</span>
          </div>
          <p className="brand-desc">
            Portal Kolaborasi Pembelajaran & Persiapan LKS (Lomba Kompetensi Siswa) Provinsi Lampung.
            Membangun generasi unggul di bidang IT Network & Cyber Security.
          </p>
        </div>
        
        <div className="footer-divider"></div>
        
        <div className="footer-bottom">
          <p className="copyright">
            &copy; {new Date().getFullYear()} Darmajaya Cyber Security Club & SMK Telkom Lampung. All rights reserved.
          </p>
          <div className="footer-links">
            <span>Dibuat dengan ❤️ untuk LKS Lampung</span>
          </div>
        </div>
      </div>

      <style>{`
        .footer {
          margin-top: 5rem;
          padding: 3rem 0 2rem 0;
          border-radius: 24px 24px 0 0 !important;
          border-bottom: none !important;
          border-left: none !important;
          border-right: none !important;
          background: rgba(10, 11, 19, 0.6) !important;
        }

        .footer-container {
          display: flex;
          flex-direction: column;
          gap: 2rem;
        }

        .footer-brand {
          max-width: 600px;
        }

        .brand-logo {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-weight: 700;
          font-size: 1.1rem;
          margin-bottom: 0.75rem;
        }

        .brand-desc {
          color: var(--text-muted);
          font-size: 0.9rem;
          line-height: 1.6;
        }

        .footer-divider {
          height: 1px;
          background: var(--border-color);
          width: 100%;
        }

        .footer-bottom {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .footer-links {
          display: flex;
          gap: 1.5rem;
        }

        @media (max-width: 768px) {
          .footer-bottom {
            flex-direction: column;
            text-align: center;
          }
        }
      `}</style>
    </footer>
  );
}
