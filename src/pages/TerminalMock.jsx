import { useState, useRef, useEffect } from 'react';
import { Terminal, Shield, ArrowRight, CornerDownLeft, Sparkles } from 'lucide-react';

const INITIAL_FS = {
  '/': {
    type: 'dir',
    children: ['home', 'etc', 'var']
  },
  '/home': {
    type: 'dir',
    children: ['student']
  },
  '/home/student': {
    type: 'dir',
    children: ['lks_info.txt', 'scripts']
  },
  '/home/student/lks_info.txt': {
    type: 'file',
    content: 'PANDUAN LKS PROVINSI LAMPUNG\n==========================\n1. IT Network Systems Administration\n2. Cyber Security\n\nUntuk memulai LKS, pastikan Anda memahami perintah dasar Linux\nseperti manajemen layanan (systemctl), apache/nginx server, bind9 DNS, \ndan debian/ubuntu package manager (apt).'
  },
  '/home/student/scripts': {
    type: 'dir',
    children: ['hello.sh']
  },
  '/home/student/scripts/hello.sh': {
    type: 'file',
    content: '#!/bin/bash\necho "Darmajaya Cyber Security Club x SMK Telkom Lampung!"'
  },
  '/etc': {
    type: 'dir',
    children: ['hostname', 'resolv.conf']
  },
  '/etc/hostname': {
    type: 'file',
    content: 'lks-node-lampung'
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
    content: '<html>\n<body>\n<h1>Selamat Datang di Web Server SMK Telkom</h1>\n</body>\n</html>'
  }
};

export default function TerminalMock() {
  const [fs, setFs] = useState(INITIAL_FS);
  const [currentPath, setCurrentPath] = useState('/home/student');
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([
    { text: 'Selamat datang di Simulator Terminal Linux LKS Lampung!', type: 'welcome' },
    { text: 'Ketik "help" untuk melihat daftar perintah yang tersedia.', type: 'welcome' },
    { text: '', type: 'spacer' }
  ]);
  
  const terminalEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom of terminal
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history]);

  const focusInput = () => {
    inputRef.current?.focus();
  };

  useEffect(() => {
    focusInput();
  }, []);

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

    const newHistory = [...history, { text: `student@lks-wsl:${currentPath}$ ${trimmedInput}`, type: 'input' }];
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
        output = `Simulator CLI Linux - Perintah Tersedia:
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
        output = 'student-telkom';
        break;

      case 'neofetch':
        output = `               .,-:;//;:=,             student@lks-wsl
           . :H@@@MM@M#H/.,+%;,        ---------------
        ,/X+ +M@@M@MM@@@MS:+-..%,      OS: Ubuntu 24.04 LTS on Windows 11
      ,+@M@M#.:M@@@@@@@@@@@H#@:+..,    Kernel: 5.15.153.1-microsoft-standard-WSL2
     ,X@@@@@@DXG#C?OOH@@@@@@@@M@H:+    Uptime: 2 hours, 15 mins
    ;K@@@@@HM@@@@@@@@@@@@@@@@@@@@@M.   Shell: bash 5.2.21
    X@@@H?H@@@@@@@@@@@@@@@@@@@@@@@@X   Terminal: Web-CLI Darmajaya-Telkom
   :M@@M#.:M@@@@@@  Darmajaya  @@@@@   CPU: Intel Core i7-12700H (16) @ 2.691GHz
   .M@@@@H.G@@@@@    Cyber     @@@@@   Memory: 8192MiB / 16384MiB (50%)
    .HM@@M$;M@@@@    Security  @@@D    
      .~OA#$;OH@@@@@@@@@@@@@@@@@#S.    Collab: Darmajaya Cyber Security Club
         .+M%%-::+#M@@@@@@@@#X+-       Partner: SMK Telkom Lampung
            .:::=:-..~#@H+:.           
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
        let targetAbs = targetRelative === '~' ? '/home/student' : getAbsolutePath(targetRelative);
        const node = fs[targetAbs];

        if (!node) {
          output = `-bash: cd: ${targetRelative}: No such file or directory`;
        } else if (node.type === 'file') {
          output = `-bash: cd: ${targetRelative}: Not a directory`;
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
          output = 'mkdir: creating nested folders is not supported in this mock terminal';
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
          output = 'touch: nested file creation is not supported';
          break;
        }
        const currentAbs = currentPath;
        const newFileAbs = currentAbs === '/' ? `/${newFileName}` : `${currentAbs}/${newFileName}`;

        if (fs[newFileAbs]) {
          // If exists, do nothing (updates timestamp in real linux)
          output = '';
        } else {
          const updatedFs = { ...fs };
          updatedFs[currentAbs] = {
            ...updatedFs[currentAbs],
            children: [...updatedFs[currentAbs].children, newFileName]
          };
          updatedFs[newFileAbs] = {
            type: 'file',
            content: `# File ${newFileName} dibuat oleh siswa SMK Telkom`
          };
          setFs(updatedFs);
          output = '';
        }
        break;
      }

      default:
        output = `-bash: ${cmd}: command not found. Ketik "help" untuk melihat perintah yang tersedia.`;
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
        <h1 className="text-gradient-cyan">Simulator Terminal Linux</h1>
        <p>Praktikkan perintah CLI dasar di bawah ini sebelum Anda mengaturnya di WSL Ubuntu PC Anda.</p>
      </header>

      <div className="terminal-container glass pulse-glow" onClick={focusInput}>
        <div className="terminal-header">
          <div className="dots-group">
            <span className="dot dot-red"></span>
            <span className="dot dot-yellow"></span>
            <span className="dot dot-green"></span>
          </div>
          <span className="terminal-header-title">Ubuntu Linux Simulator (Darmajaya × Telkom)</span>
          <div className="terminal-brand-badge">
            <Shield size={12} />
            <span>Secured CLI</span>
          </div>
        </div>

        <div className="terminal-body-scroll">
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
            <span className="terminal-prompt">student@lks-wsl:{currentPath}$</span>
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
          <div ref={terminalEndRef} />
        </div>
      </div>

      <div className="terminal-guide glass">
        <h3>💡 Tips Belajar CLI:</h3>
        <div className="tips-list">
          <div className="tip-item">
            <Sparkles size={16} className="text-gradient-cyan" />
            <span>Ketik `neofetch` untuk melihat visualisasi logo Darmajaya × SMK Telkom.</span>
          </div>
          <div className="tip-item">
            <Sparkles size={16} className="text-gradient-cyan" />
            <span>Ketik `cd scripts` lalu `cat hello.sh` untuk melihat isi skrip sh.</span>
          </div>
          <div className="tip-item">
            <Sparkles size={16} className="text-gradient-cyan" />
            <span>Gunakan `mkdir folder_baru` lalu `ls` untuk melihat folder baru Anda di simulator.</span>
          </div>
        </div>
      </div>

      <style>{`
        .terminal-page {
          padding-top: 3rem;
          max-width: 1000px;
          min-height: 80vh;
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
          height: 420px;
          overflow-y: auto;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
          display: flex;
          flex-direction: column;
          gap: 0.35rem;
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
        }

        .input-line {
          color: var(--text-main);
          font-weight: 600;
        }

        .output-line {
          color: #b4bbc4;
        }

        .neofetch-output {
          color: #a9b1d6;
          line-height: 1.4;
          white-space: pre;
          overflow-x: auto;
        }

        .ls-output {
          color: #00f2fe;
          font-weight: bold;
        }

        /* Terminal Input styling */
        .terminal-input-prompt {
          display: flex;
          align-items: center;
          width: 100%;
          position: relative;
        }

        .terminal-prompt {
          color: #38bdf8;
          font-weight: bold;
          margin-right: 0.5rem;
          flex-shrink: 0;
        }

        .terminal-real-input {
          background: transparent;
          border: none;
          outline: none;
          color: var(--text-main);
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
          flex-grow: 1;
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
