import { useState, useRef, useEffect } from 'react';
import { Terminal, Shield, ArrowRight, CornerDownLeft, Sparkles, Maximize2, Minimize2 } from 'lucide-react';

const INITIAL_FS = {
  '/': {
    type: 'dir',
    children: ['home', 'etc', 'var']
  },
  '/home': {
    type: 'dir',
    children: ['kali']
  },
  '/home/kali': {
    type: 'dir',
    children: ['lks_info.txt', 'scripts']
  },
  '/home/kali/lks_info.txt': {
    type: 'file',
    content: 'PANDUAN LKS PROVINSI LAMPUNG - KALI LINUX\n======================================\n1. IT Network Systems Administration\n2. Cyber Security\n\nDi Kali Linux, Anda memiliki berbagai pre-installed tools untuk\npenetration testing dan security auditing.\n\nUntuk memulai LKS, pastikan Anda memahami perintah dasar Linux\ndan cara mengelola paket dengan APT (`apt update`, `apt install`).'
  },
  '/home/kali/scripts': {
    type: 'dir',
    children: ['hello.sh']
  },
  '/home/kali/scripts/hello.sh': {
    type: 'file',
    content: '#!/bin/bash\necho "DCSC x SMK Telkom Lampung - Kali Linux ready!"'
  },
  '/etc': {
    type: 'dir',
    children: ['hostname', 'resolv.conf']
  },
  '/etc/hostname': {
    type: 'file',
    content: 'kali'
  },
  '/etc/resolv.conf': {
    type: 'file',
    content: 'nameserver 8.8.8.8\nnameserver 1.1.1.1'
  },
  '/var': {
    type: 'dir',
    children: ['www']
  },
  '/var/www': {
    type: 'dir',
    children: ['html']
  },
  '/var/www/html': {
    type: 'dir',
    children: ['index.html']
  },
  '/var/www/html/index.html': {
    type: 'file',
    content: '<html>\n<body>\n<h1>Selamat Datang di Web Server SMK Telkom - Kali WSL</h1>\n</body>\n</html>'
  }
};

export default function TerminalMock() {
  const [fs, setFs] = useState(INITIAL_FS);
  const [currentPath, setCurrentPath] = useState('/home/kali');
  const [input, setInput] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [history, setHistory] = useState([
    { text: 'Selamat datang di Simulator Terminal Kali Linux (DCSC x SMK Telkom)!', type: 'welcome' },
    { text: 'Ketik "help" untuk melihat daftar perintah yang tersedia.', type: 'welcome' },
    { text: '', type: 'spacer' }
  ]);
  
  const terminalBodyRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll to bottom of terminal body container ONLY (no page scrolling)
  useEffect(() => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  }, [history]);

  const focusInput = () => {
    inputRef.current?.focus();
  };

  useEffect(() => {
    focusInput();
  }, [isFullscreen]);

  const getAbsolutePath = (path) => {
    if (path.startsWith('/')) {
      return path;
    }
    const current = currentPath === '/' ? '' : currentPath;
    const parts = (current + '/' + path).split('/');
    const resolved = [];
    for (let part of parts) {
      if (part === '' || part === '.') continue;
      if (part === '..') {
        resolved.pop();
      } else {
        resolved.push(part);
      }
    }
    return '/' + resolved.join('/');
  };

  const handleCommand = (e) => {
    if (e.key !== 'Enter') return;

    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    const newHistory = [...history, { text: `┌──(kali㉿kali)-[${currentPath}]\n└─$ ${trimmedInput}`, type: 'input' }];
    const tokens = trimmedInput.split(/\s+/);
    const cmd = tokens[0].toLowerCase();
    const args = tokens.slice(1);

    let output = '';
    let outputType = 'output';

    switch (cmd) {
      case 'clear':
        setHistory([]);
        setInput('');
        return;
      
      case 'help':
        output = `Simulator CLI Kali Linux - Perintah Tersedia:
  help           Menampilkan bantuan ini
  clear          Membersihkan layar terminal
  pwd            Print Working Directory (melihat folder aktif)
  ls [path]      List files/directories (melihat isi folder)
  cd [path]      Change Directory (berpindah folder)
  cat [file]     Concatenate and display file content (melihat isi file)
  mkdir [name]   Make Directory (membuat folder baru)
  touch [name]   Create File (membuat file baru)
  whoami         Menampilkan user aktif saat ini
  neofetch       Menampilkan detail sistem operasi mock
  echo [text]    Menampilkan baris teks`;
        break;

      case 'pwd':
        output = currentPath;
        break;

      case 'whoami':
        output = 'kali';
        break;

      case 'neofetch':
        output = `               .\`             kali@kali
              .o\`            ---------
             .o\`             OS: Kali GNU/Linux Rolling x86_64
            .o\`              Host: WSL 2 (microsoft-standard-WSL2)
           .o\`               Kernel: 5.15.153.1-microsoft
          .o\`                Uptime: 4 hours, 32 mins
     ..\`  .o\`   ..\`          Shell: zsh 5.9
    .o\`  .o\`   .o\`           Resolution: 1920x1080
    .o\`  .o\`   .o\`           Terminal: Web-Kali-CLI DCSC
    .o\`  .o\`   .o\`           CPU: AMD Ryzen 5 5600H (12) @ 3.300GHz
     ..\`  .o\`   ..\`          Memory: 4096MiB / 8192MiB (50%)
          .o\`                
           .o\`               Collab: DCSC x SMK Telkom Lampung
            .o\`              Target: IT Network & Cyber Security LKS
             .o\`             
              .o\`            
`;
        outputType = 'neofetch';
        break;

      case 'echo':
        output = args.join(' ');
        break;

      case 'ls': {
        const targetRelative = args[0] || '.';
        const targetAbs = getAbsolutePath(targetRelative);
        const node = fs[targetAbs];

        if (!node) {
          output = `ls: cannot access '${targetRelative}': No such file or directory`;
        } else if (node.type === 'file') {
          output = targetRelative;
        } else {
          output = node.children.join('   ');
          outputType = 'ls';
        }
        break;
      }

      case 'cd': {
        const targetRelative = args[0] || '~';
        let targetAbs = targetRelative === '~' ? '/home/kali' : getAbsolutePath(targetRelative);
        const node = fs[targetAbs];

        if (!node) {
          output = `cd: no such file or directory: ${targetRelative}`;
        } else if (node.type === 'file') {
          output = `cd: not a directory: ${targetRelative}`;
        } else {
          setCurrentPath(targetAbs);
          setInput('');
          setHistory(newHistory);
          return;
        }
        break;
      }

      case 'cat': {
        if (args.length === 0) {
          output = 'cat: missing file operand';
          break;
        }
        const targetRelative = args[0];
        const targetAbs = getAbsolutePath(targetRelative);
        const node = fs[targetAbs];

        if (!node) {
          output = `cat: ${targetRelative}: No such file or directory`;
        } else if (node.type === 'dir') {
          output = `cat: ${targetRelative}: Is a directory`;
        } else {
          output = node.content;
        }
        break;
      }

      case 'mkdir': {
        if (args.length === 0) {
          output = 'mkdir: missing operand';
          break;
        }
        const newDirName = args[0];
        if (newDirName.includes('/')) {
          output = 'mkdir: nested folders not supported in mock';
          break;
        }
        const currentAbs = currentPath;
        const newDirAbs = currentAbs === '/' ? `/${newDirName}` : `${currentAbs}/${newDirName}`;
        
        if (fs[newDirAbs]) {
          output = `mkdir: cannot create directory '${newDirName}': File exists`;
        } else {
          const updatedFs = { ...fs };
          updatedFs[currentAbs] = {
            ...updatedFs[currentAbs],
            children: [...updatedFs[currentAbs].children, newDirName]
          };
          updatedFs[newDirAbs] = {
            type: 'dir',
            children: []
          };
          setFs(updatedFs);
          output = '';
        }
        break;
      }

      case 'touch': {
        if (args.length === 0) {
          output = 'touch: missing file operand';
          break;
        }
        const newFileName = args[0];
        if (newFileName.includes('/')) {
          output = 'touch: nested files not supported';
          break;
        }
        const currentAbs = currentPath;
        const newFileAbs = currentAbs === '/' ? `/${newFileName}` : `${currentAbs}/${newFileName}`;

        if (fs[newFileAbs]) {
          output = '';
        } else {
          const updatedFs = { ...fs };
          updatedFs[currentAbs] = {
            ...updatedFs[currentAbs],
            children: [...updatedFs[currentAbs].children, newFileName]
          };
          updatedFs[newFileAbs] = {
            type: 'file',
            content: `# File ${newFileName} created on Kali WSL`
          };
          setFs(updatedFs);
          output = '';
        }
        break;
      }

      default:
        output = `zsh: command not found: ${cmd}. Ketik "help" untuk melihat bantuan.`;
    }

    if (output) {
      newHistory.push({ text: output, type: outputType });
    }
    setHistory(newHistory);
    setInput('');
  };

  return (
    <div className="terminal-page container">
      <header className="page-header">
        <h1 className="text-gradient-cyan">Simulator Terminal Kali Linux</h1>
        <p>Praktikkan perintah CLI dasar di bawah ini sebelum Anda mengaturnya di WSL Kali PC Anda.</p>
      </header>

      <div className={`terminal-container glass pulse-glow ${isFullscreen ? 'fullscreen' : ''}`} onClick={focusInput}>
        <div className="terminal-header">
          <div className="dots-group">
            <span className="dot dot-red"></span>
            <span className="dot dot-yellow"></span>
            <span className="dot dot-green"></span>
          </div>
          <span className="terminal-header-title">Kali GNU/Linux Rolling Simulator (DCSC x SMK Telkom)</span>
          
          <div className="header-right">
            <button 
              type="button" 
              className="btn-terminal-fullscreen" 
              onClick={(e) => { e.stopPropagation(); setIsFullscreen(!isFullscreen); }}
            >
              {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
            </button>
            <div className="terminal-brand-badge">
              <Shield size={12} />
              <span>Secured CLI</span>
            </div>
          </div>
        </div>

        <div className="terminal-body-scroll" ref={terminalBodyRef}>
          {history.map((line, idx) => {
            if (line.type === 'spacer') {
              return <div key={idx} className="terminal-spacer" />;
            }
            if (line.type === 'welcome') {
              return <div key={idx} className="terminal-welcome-text">{line.text}</div>;
            }
            if (line.type === 'neofetch') {
              return <pre key={idx} className="neofetch-output">{line.text}</pre>;
            }
            if (line.type === 'ls') {
              return <div key={idx} className="ls-output">{line.text}</div>;
            }
            return (
              <pre
                key={idx}
                className={`terminal-line ${line.type === 'input' ? 'input-line' : 'output-line'}`}
              >
                {line.text}
              </pre>
            );
          })}
          
          <div className="terminal-input-prompt">
            <div className="prompt-block">
              <span className="prompt-top">┌──(kali㉿kali)-[{currentPath}]</span>
              <span className="prompt-bottom">└─$</span>
            </div>
            <input
              ref={inputRef}
              type="text"
              className="terminal-real-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleCommand}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              spellCheck="false"
            />
            <span className="input-cursor-mock"></span>
          </div>
        </div>
      </div>

      <div className="terminal-guide glass">
        <h3>💡 Tips Belajar CLI Kali:</h3>
        <div className="tips-list">
          <div className="tip-item">
            <Sparkles size={16} className="text-gradient-cyan" />
            <span>Ketik `neofetch` untuk melihat detail logo Kali Linux.</span>
          </div>
          <div className="tip-item">
            <Sparkles size={16} className="text-gradient-cyan" />
            <span>Ketik `cat lks_info.txt` untuk membaca panduan LKS IT Network & Cyber Security.</span>
          </div>
          <div className="tip-item">
            <Sparkles size={16} className="text-gradient-cyan" />
            <span>Ketik `cd scripts` lalu `cat hello.sh` untuk melihat skrip shell.</span>
          </div>
        </div>
      </div>

      <style>{`
        .terminal-page {
          padding-top: 3rem;
          max-width: 1000px;
          min-height: 80vh;
          transition: var(--transition);
        }

        .page-header {
          text-align: center;
          margin-bottom: 2rem;
        }

        .page-header h1 {
          font-size: 2.5rem;
          margin-bottom: 0.5rem;
        }

        .page-header p {
          color: var(--text-muted);
        }

        /* Terminal Container */
        .terminal-container {
          background: #040508 !important;
          border-color: rgba(255, 255, 255, 0.05) !important;
          border-radius: 16px;
          overflow: hidden;
          box-shadow: 0 20px 50px rgba(0, 0, 0, 0.7);
          margin-bottom: 2rem;
          cursor: text;
          transition: all 0.3s ease;
        }

        /* Fullscreen Mode styling */
        .terminal-container.fullscreen {
          position: fixed;
          top: 0;
          left: 0;
          width: 100vw;
          height: 100vh;
          z-index: 9999;
          border-radius: 0;
          margin: 0;
        }

        .terminal-container.fullscreen .terminal-body-scroll {
          height: calc(100vh - 50px);
        }

        .terminal-header {
          background: #0c0d14;
          padding: 0.75rem 1.25rem;
          display: flex;
          align-items: center;
          justify-content: space-between;
          border-bottom: 1px solid rgba(255, 255, 255, 0.06);
        }

        .dots-group {
          display: flex;
          gap: 0.5rem;
        }

        .terminal-header-title {
          font-size: 0.8rem;
          color: var(--text-muted);
          font-weight: 500;
        }

        .header-right {
          display: flex;
          align-items: center;
          gap: 1rem;
        }

        .btn-terminal-fullscreen {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-color);
          color: var(--text-main);
          padding: 0.25rem 0.6rem;
          border-radius: 6px;
          font-size: 0.75rem;
          cursor: pointer;
          font-family: inherit;
          transition: var(--transition);
        }

        .btn-terminal-fullscreen:hover {
          background: rgba(0, 242, 254, 0.1);
          border-color: var(--primary);
          color: var(--primary);
        }

        .terminal-brand-badge {
          display: flex;
          align-items: center;
          gap: 0.3rem;
          background: rgba(0, 242, 254, 0.1);
          color: var(--primary);
          padding: 0.2rem 0.5rem;
          border-radius: 4px;
          font-size: 0.7rem;
          font-weight: 600;
          text-transform: uppercase;
        }

        .terminal-body-scroll {
          padding: 1.5rem;
          height: 440px;
          overflow-y: auto;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          background: #020204;
        }

        .terminal-spacer {
          height: 0.75rem;
        }

        .terminal-welcome-text {
          color: var(--primary);
          font-weight: 500;
        }

        .terminal-line {
          white-space: pre-wrap;
          word-break: break-all;
          line-height: 1.5;
        }

        .input-line {
          color: #a9b1d6;
          font-weight: 500;
        }

        .output-line {
          color: #b4bbc4;
        }

        .neofetch-output {
          color: #a9b1d6;
          line-height: 1.3;
          white-space: pre;
          overflow-x: auto;
        }

        .ls-output {
          color: #00f2fe;
          font-weight: bold;
        }

        /* Kali Terminal Input prompt styling */
        .terminal-input-prompt {
          display: flex;
          flex-direction: column;
          width: 100%;
          gap: 0.2rem;
          margin-top: 0.5rem;
        }

        .prompt-block {
          display: flex;
          flex-direction: column;
          font-weight: bold;
        }

        .prompt-top {
          color: #38bdf8;
        }

        .prompt-bottom {
          color: #27c93f;
          margin-right: 0.5rem;
        }

        .terminal-input-prompt {
          display: flex;
          position: relative;
        }

        .terminal-real-input {
          background: transparent;
          border: none;
          outline: none;
          color: var(--text-main);
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
          width: 100%;
          padding-left: 2.2rem;
          margin-top: -1.3rem;
          caret-color: var(--primary);
        }

        /* Guide below terminal */
        .terminal-guide {
          padding: 1.5rem 2rem;
          background: rgba(18, 20, 32, 0.4) !important;
        }

        .terminal-guide h3 {
          font-size: 1.1rem;
          font-weight: 700;
          margin-bottom: 1rem;
        }

        .tips-list {
          display: flex;
          flex-direction: column;
          gap: 0.75rem;
        }

        .tip-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.9rem;
          color: var(--text-muted);
        }
      `}</style>
    </div>
  );
}
