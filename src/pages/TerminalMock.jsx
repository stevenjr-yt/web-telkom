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
  
  // Package, Service and Firewall states for rich CLI Simulation
  const [installedPackages, setInstalledPackages] = useState(['ufw', 'ssh']); // Default pre-installed
  const [activeServices, setActiveServices] = useState({
    apache2: false,
    nginx: false,
    bind9: false,
    ssh: true
  });
  const [firewallEnabled, setFirewallEnabled] = useState(false);

  // Nano Editor States
  const [nanoFile, setNanoFile] = useState(null);
  const [nanoContent, setNanoContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [nanoState, setNanoState] = useState('editor'); // 'editor', 'prompt-save', 'prompt-filename'
  const [nanoInput, setNanoInput] = useState('');

  const [history, setHistory] = useState([
    { text: 'Selamat datang di Simulator Terminal Kali Linux (DCSC x SMK Telkom)!', type: 'welcome' },
    { text: 'Ketik "help" untuk melihat daftar perintah yang tersedia.', type: 'welcome' },
    { text: '', type: 'spacer' }
  ]);
  
  const terminalBodyRef = useRef(null);
  const inputRef = useRef(null);
  const nanoTextareaRef = useRef(null);
  const nanoInputRef = useRef(null);

  // Scroll to bottom of terminal body container ONLY
  useEffect(() => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  }, [history]);

  const focusInput = () => {
    if (nanoFile) {
      if (nanoState === 'editor') {
        nanoTextareaRef.current?.focus();
      } else if (nanoState === 'prompt-filename') {
        nanoInputRef.current?.focus();
      }
    } else {
      inputRef.current?.focus();
    }
  };

  useEffect(() => {
    focusInput();
  }, [isFullscreen, nanoFile, nanoState]);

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

  // Exit Nano Editor Mode
  const exitNano = () => {
    setNanoFile(null);
    setNanoContent('');
    setOriginalContent('');
    setNanoState('editor');
    setNanoInput('');
    setHistory(prev => [
      ...prev,
      { text: '┌──(kali㉿kali)-[' + currentPath + ']', type: 'input' },
      { text: 'Exited GNU nano editor.', type: 'output' },
      { text: '', type: 'spacer' }
    ]);
    setTimeout(focusInput, 50);
  };

  // Save/Write file to Virtual Filesystem state
  const saveFile = (fileName, contentToSave) => {
    const targetAbs = getAbsolutePath(fileName);
    const updatedFs = { ...fs };
    
    const parts = targetAbs.split('/');
    const fileBasename = parts.pop();
    const parentAbs = parts.join('/') || '/';
    
    if (!updatedFs[parentAbs] || updatedFs[parentAbs].type !== 'dir') {
      setHistory(prev => [...prev, { text: `nano: cannot save to '${fileName}': Parent directory does not exist`, type: 'output' }]);
      exitNano();
      return;
    }

    if (!updatedFs[targetAbs]) {
      updatedFs[parentAbs] = {
        ...updatedFs[parentAbs],
        children: [...new Set([...updatedFs[parentAbs].children, fileBasename])]
      };
    }

    updatedFs[targetAbs] = {
      type: 'file',
      content: contentToSave
    };

    setFs(updatedFs);
    setOriginalContent(contentToSave);
    
    setHistory(prev => [
      ...prev,
      { text: `[ Wrote ${contentToSave.split('\n').length} lines to ${fileName} ]`, type: 'output' }
    ]);

    exitNano();
  };

  // Handle keyboard events inside Nano Editor
  const handleNanoKeyDown = (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'x') {
      e.preventDefault();
      if (nanoContent !== originalContent) {
        setNanoState('prompt-save');
      } else {
        exitNano();
      }
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'o') {
      e.preventDefault();
      setNanoState('prompt-filename');
    }
  };

  // Handle filename prompt submission
  const handleNanoInputKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (nanoInput.trim()) {
        saveFile(nanoInput.trim(), nanoContent);
      }
    } else if (e.key === 'Escape' || (e.ctrlKey && e.key.toLowerCase() === 'c')) {
      e.preventDefault();
      setNanoState('editor');
    }
  };

  // Handle Global keypresses during prompts
  useEffect(() => {
    const handleGlobalKeys = (e) => {
      if (!nanoFile) return;
      
      if (nanoState === 'prompt-save') {
        const key = e.key.toLowerCase();
        if (key === 'y') {
          e.preventDefault();
          setNanoState('prompt-filename');
        } else if (key === 'n') {
          e.preventDefault();
          exitNano();
        } else if (e.ctrlKey && key === 'c') {
          e.preventDefault();
          setNanoState('editor');
        }
      }
    };
    
    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, [nanoFile, nanoState, nanoContent, originalContent, nanoInput]);

  const handleCommand = (e) => {
    if (e.key !== 'Enter') return;

    const trimmedInput = input.trim();
    if (!trimmedInput) return;

    const newHistory = [...history, { text: `┌──(kali㉿kali)-[${currentPath}]\n└─$ ${trimmedInput}`, type: 'input' }];
    const tokens = trimmedInput.split(/\s+/);
    
    // Command Pre-processor (supports sudo)
    let commandTokens = tokens;
    let isSudo = false;
    
    if (tokens[0].toLowerCase() === 'sudo') {
      isSudo = true;
      if (tokens.length === 1) {
        setHistory([...newHistory, { text: 'usage: sudo [-e] [-u user] command', type: 'output' }]);
        setInput('');
        return;
      }
      commandTokens = tokens.slice(1);
    }

    const cmd = commandTokens[0].toLowerCase();
    const args = commandTokens.slice(1);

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
  cat [file]     Melihat isi file
  nano [file]    Mengedit/membuat file baru
  mkdir [name]   Membuat folder baru
  touch [name]   Membuat file kosong baru
  rm [-rf] [name]Menghapus file atau folder
  cp [src] [dest]Menyalin file
  mv [src] [dest]Memindahkan atau merename file
  chmod [perm][f]Mengubah permission file
  whoami         Menampilkan user aktif saat ini
  neofetch       Menampilkan detail sistem operasi mock
  echo [text]    Menampilkan baris teks
  ip a           Menampilkan alamat IP antarmuka jaringan
  ping [host]    Ping host target
  apt install[p] Menginstal paket (apache2, nginx, bind9, ssh, nmap)
  systemctl[a][s]Mengontrol service server daemon
  curl [url]     Mengambil konten web server lokal
  ufw [opts]     Mengatur ufw firewall rules
  uname -a       Menampilkan informasi kernel Linux
  history        Menampilkan riwayat perintah yang diketik`;
        break;

      case 'pwd':
        output = currentPath;
        break;

      case 'whoami':
        output = isSudo ? 'root' : 'kali';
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

      case 'nano': {
        if (args.length === 0) {
          output = 'nano: file operand required';
          break;
        }
        const targetRelative = args[0];
        const targetAbs = getAbsolutePath(targetRelative);
        const node = fs[targetAbs];

        if (node && node.type === 'dir') {
          output = `nano: '${targetRelative}' is a directory`;
        } else {
          setNanoFile(targetRelative);
          setNanoInput(targetRelative);
          const initialContent = node ? node.content : '';
          setNanoContent(initialContent);
          setOriginalContent(initialContent);
          setNanoState('editor');
          setInput('');
          setHistory(newHistory);
          return;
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

      case 'rm': {
        if (args.length === 0) {
          output = 'rm: missing operand';
          break;
        }
        let isRecursive = false;
        let targetIndex = 0;
        if (args[0] === '-rf' || args[0] === '-r' || args[0] === '-f') {
          isRecursive = true;
          targetIndex = 1;
        }
        const targetRelative = args[targetIndex];
        if (!targetRelative) {
          output = 'rm: missing operand';
          break;
        }
        const targetAbs = getAbsolutePath(targetRelative);
        const node = fs[targetAbs];
        if (!node) {
          output = `rm: cannot remove '${targetRelative}': No such file or directory`;
          break;
        }
        if (node.type === 'dir' && !isRecursive) {
          output = `rm: cannot remove '${targetRelative}': Is a directory`;
          break;
        }

        const updatedFs = { ...fs };
        const parts = targetAbs.split('/');
        const fileBasename = parts.pop();
        const parentAbs = parts.join('/') || '/';

        delete updatedFs[targetAbs];

        if (node.type === 'dir') {
          Object.keys(updatedFs).forEach(path => {
            if (path.startsWith(targetAbs + '/')) {
              delete updatedFs[path];
            }
          });
        }

        if (updatedFs[parentAbs]) {
          updatedFs[parentAbs] = {
            ...updatedFs[parentAbs],
            children: updatedFs[parentAbs].children.filter(c => c !== fileBasename)
          };
        }

        setFs(updatedFs);
        output = '';
        break;
      }

      case 'cp': {
        if (args.length < 2) {
          output = 'cp: missing destination file operand';
          break;
        }
        const srcRelative = args[0];
        const destRelative = args[1];
        const srcAbs = getAbsolutePath(srcRelative);
        const destAbs = getAbsolutePath(destRelative);
        const srcNode = fs[srcAbs];
        if (!srcNode) {
          output = `cp: cannot stat '${srcRelative}': No such file or directory`;
          break;
        }
        if (srcNode.type === 'dir') {
          output = `cp: -r not specified; omitting directory '${srcRelative}'`;
          break;
        }
        const updatedFs = { ...fs };
        const destParts = destAbs.split('/');
        const destBasename = destParts.pop();
        const destParentAbs = destParts.join('/') || '/';

        if (!updatedFs[destParentAbs]) {
          output = `cp: cannot create regular file '${destRelative}': No such file or directory`;
          break;
        }

        updatedFs[destAbs] = {
          type: 'file',
          content: srcNode.content
        };
        updatedFs[destParentAbs] = {
          ...updatedFs[destParentAbs],
          children: [...new Set([...updatedFs[destParentAbs].children, destBasename])]
        };

        setFs(updatedFs);
        output = '';
        break;
      }

      case 'mv': {
        if (args.length < 2) {
          output = 'mv: missing destination file operand';
          break;
        }
        const srcRelative = args[0];
        const destRelative = args[1];
        const srcAbs = getAbsolutePath(srcRelative);
        const destAbs = getAbsolutePath(destRelative);
        const srcNode = fs[srcAbs];
        if (!srcNode) {
          output = `mv: cannot stat '${srcRelative}': No such file or directory`;
          break;
        }
        const updatedFs = { ...fs };
        
        const srcParts = srcAbs.split('/');
        const srcBasename = srcParts.pop();
        const srcParentAbs = srcParts.join('/') || '/';
        if (updatedFs[srcParentAbs]) {
          updatedFs[srcParentAbs] = {
            ...updatedFs[srcParentAbs],
            children: updatedFs[srcParentAbs].children.filter(c => c !== srcBasename)
          };
        }

        const destParts = destAbs.split('/');
        const destBasename = destParts.pop();
        const destParentAbs = destParts.join('/') || '/';

        updatedFs[destAbs] = srcNode;
        
        if (updatedFs[destParentAbs]) {
          updatedFs[destParentAbs] = {
            ...updatedFs[destParentAbs],
            children: [...new Set([...updatedFs[destParentAbs].children, destBasename])]
          };
        }

        delete updatedFs[srcAbs];
        setFs(updatedFs);
        output = '';
        break;
      }

      case 'chmod': {
        if (args.length < 2) {
          output = 'chmod: missing operand';
          break;
        }
        output = ''; // Operates silently
        break;
      }

      case 'ip': {
        const sub = args[0]?.toLowerCase();
        if (sub === 'a' || sub === 'addr' || sub === 'address') {
          output = `1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    link/loopback 00:00:00:00:00:00 brd 00:00:00:00:00:00
    inet 127.0.0.1/8 scope host lo
       valid_lft forever preferred_lft forever
2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc mq state UP group default qlen 1000
    link/ether 00:15:5d:01:23:45 brd ff:ff:ff:ff:ff:ff
    inet 172.20.10.15/24 brd 172.20.10.255 scope global eth0
       valid_lft forever preferred_lft forever`;
        } else {
          output = 'ip: options are a, addr, address';
        }
        break;
      }

      case 'ping': {
        const host = args[0];
        if (!host) {
          output = 'ping: missing host operand';
          break;
        }
        output = `PING ${host} (127.0.0.1) 56(84) bytes of data.
64 bytes from localhost (127.0.0.1): icmp_seq=1 ttl=64 time=0.045 ms
64 bytes from localhost (127.0.0.1): icmp_seq=2 ttl=64 time=0.038 ms
64 bytes from localhost (127.0.0.1): icmp_seq=3 ttl=64 time=0.041 ms

--- ${host} ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2043ms
rtt min/avg/max/mdev = 0.038/0.041/0.045/0.003 ms`;
        break;
      }

      case 'uname': {
        if (args[0] === '-a') {
          output = 'Linux kali 5.15.153.1-microsoft-standard-WSL2 #1 SMP Wed Jun 3 23:41:41 WITA 2026 x86_64 GNU/Linux';
        } else {
          output = 'Linux';
        }
        break;
      }

      case 'history': {
        output = history
          .filter(h => h.type === 'input')
          .map((h, i) => `  ${i + 1}  ${h.text.split('\n').pop().replace('└─$ ', '')}`)
          .join('\n');
        break;
      }

      case 'apt':
      case 'apt-get': {
        const action = args[0]?.toLowerCase();
        const pkg = args[1]?.toLowerCase();
        if (action === 'update') {
          output = `Get:1 http://http.kali.org/kali kali-rolling InRelease [41.5 kB]
Get:2 http://http.kali.org/kali kali-rolling/main amd64 Packages [19.2 MB]
Fetched 19.2 MB in 3s (5,420 kB/s)
Reading package lists... Done
Building dependency tree... Done
Reading state information... Done`;
        } else if (action === 'install') {
          if (!pkg) {
            output = 'apt: install requires a package name';
          } else {
            const allowedPackages = ['nmap', 'apache2', 'nginx', 'bind9', 'ssh', 'ufw'];
            if (!allowedPackages.includes(pkg)) {
              output = `E: Unable to locate package ${pkg}`;
            } else if (installedPackages.includes(pkg)) {
              output = `${pkg} is already the newest version (1.0.0).`;
            } else {
              setInstalledPackages([...installedPackages, pkg]);
              output = `Reading package lists... Done
Building dependency tree... Done
The following NEW packages will be installed:
  ${pkg}
0 upgraded, 1 newly installed, 0 to remove.
Need to get 1,200 kB of archives.
After this operation, 4,500 kB of additional disk space will be used.
Get:1 http://http.kali.org/kali rolling/main amd64 ${pkg} [1,200 kB]
Fetched 1,200 kB in 1s (1,200 kB/s)
Selecting previously unselected package ${pkg}.
Preparing to unpack .../${pkg}_1.0.0_amd64.deb ...
Unpacking ${pkg} ...
Setting up ${pkg} (1.0.0) ...
Processing triggers for man-db ...`;
            }
          }
        } else if (action === 'list') {
          if (args[1] === '--installed') {
            output = installedPackages.map(p => `${p}/rolling,now 1.0.0 amd64 [installed]`).join('\n') || 'No packages installed via apt.';
          } else {
            output = 'apt list: list options not fully supported in simulator';
          }
        } else {
          output = 'apt: options are update, install [pkg], list --installed';
        }
        break;
      }

      case 'systemctl': {
        const action = args[0]?.toLowerCase();
        const service = args[1]?.toLowerCase();
        if (!action || !service) {
          output = 'systemctl: missing action or service name';
          break;
        }
        const validServices = ['apache2', 'nginx', 'bind9', 'ssh'];
        if (!validServices.includes(service)) {
          output = `Failed to stop ${service}.service: Unit ${service}.service not loaded.`;
          break;
        }
        if (!installedPackages.includes(service)) {
          output = `Failed to start ${service}.service: Unit ${service}.service not found (install it first via apt!).`;
          break;
        }
        if (action === 'start') {
          setActiveServices({ ...activeServices, [service]: true });
          output = '';
        } else if (action === 'stop') {
          setActiveServices({ ...activeServices, [service]: false });
          output = '';
        } else if (action === 'restart') {
          setActiveServices({ ...activeServices, [service]: true });
          output = '';
        } else if (action === 'status') {
          const active = activeServices[service];
          output = `● ${service}.service - Mock ${service} server daemon
     Loaded: loaded (/lib/systemd/system/${service}.service; enabled; vendor preset: enabled)
     Active: ${active ? 'active (running)' : 'inactive (dead)'} since Wed 2026-06-03 23:41:00 WITA; 5min ago
   Main PID: ${active ? '2405' : ''} (code=exited, status=0/SUCCESS)
     CGroup: /system.slice/${service}.service`;
        } else {
          output = 'systemctl: action not supported (try status, start, stop, restart)';
        }
        break;
      }

      case 'curl': {
        const url = args[0]?.toLowerCase();
        if (!url) {
          output = 'curl: try \'curl --help\' for more information';
          break;
        }
        if (url === 'localhost' || url === '127.0.0.1' || url === 'http://localhost') {
          if (activeServices.apache2 && installedPackages.includes('apache2')) {
            const webNode = fs['/var/www/html/index.html'];
            output = webNode ? webNode.content : '404 - Not Found';
          } else if (activeServices.nginx && installedPackages.includes('nginx')) {
            output = 'Welcome to nginx on Kali WSL!';
          } else {
            output = 'curl: (7) Failed to connect to localhost port 80: Connection refused';
          }
        } else {
          output = `curl: (6) Could not resolve host: ${url}`;
        }
        break;
      }

      case 'ufw': {
        const action = args[0]?.toLowerCase();
        if (action === 'enable') {
          setFirewallEnabled(true);
          output = 'Firewall is active and enabled on system startup';
        } else if (action === 'disable') {
          setFirewallEnabled(false);
          output = 'Firewall stopped and disabled on system startup';
        } else if (action === 'status') {
          output = `Status: ${firewallEnabled ? 'active' : 'inactive'}
      
To                         Action      From
--                         ------      ----
22/tcp                     ALLOW       Anywhere
80/tcp                     ALLOW       Anywhere`;
        } else if (action === 'allow') {
          const port = args[1];
          output = `Rule added\nRule added (v6)`;
        } else {
          output = 'ufw: try \'ufw status\', \'ufw enable\', \'ufw disable\', \'ufw allow [port]\'';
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
          {nanoFile ? (
            /* GNU Nano Text Editor Interface Overlay */
            <div className="nano-editor-wrapper">
              <div className="nano-header">
                <span>UW-Nano 7.2</span>
                <span className="nano-header-filename">File: {nanoInput}</span>
                <span className="nano-header-status">{nanoContent !== originalContent ? 'Modified' : ''}</span>
              </div>
              
              <div className="nano-body-content">
                {nanoState === 'editor' ? (
                  <textarea
                    ref={nanoTextareaRef}
                    className="nano-textarea"
                    value={nanoContent}
                    onChange={(e) => setNanoContent(e.target.value)}
                    onKeyDown={handleNanoKeyDown}
                    spellCheck="false"
                    autoFocus
                  />
                ) : (
                  <div className="nano-textarea-disabled">
                    <pre>{nanoContent}</pre>
                  </div>
                )}
              </div>

              {/* Interactive Prompts Bar */}
              <div className="nano-prompts-bar">
                {nanoState === 'prompt-save' && (
                  <div className="nano-prompt-line">
                    <span>Save modified buffer? (Answering "No" will DISCARD changes.) </span>
                    <span className="nano-prompt-options"><strong>[Y]</strong> Yes, <strong>[N]</strong> No, <strong>[Ctrl+C]</strong> Cancel</span>
                  </div>
                )}
                {nanoState === 'prompt-filename' && (
                  <div className="nano-prompt-line">
                    <span>File Name to Write: </span>
                    <input
                      ref={nanoInputRef}
                      type="text"
                      className="nano-prompt-input"
                      value={nanoInput}
                      onChange={(e) => setNanoInput(e.target.value)}
                      onKeyDown={handleNanoInputKeyDown}
                      autoFocus
                    />
                  </div>
                )}
              </div>

              <div className="nano-footer">
                <div className="nano-footer-row">
                  <div className="nano-key">^G<span> Get Help</span></div>
                  <div className="nano-key">^O<span> Write Out</span></div>
                  <div className="nano-key">^W<span> Where Is</span></div>
                  <div className="nano-key">^K<span> Cut</span></div>
                  <div className="nano-key">^T<span> Execute</span></div>
                  <div className="nano-key">^C<span> Cur Pos</span></div>
                </div>
                <div className="nano-footer-row">
                  <div className="nano-key">^X<span> Exit</span></div>
                  <div className="nano-key">^R<span> Read File</span></div>
                  <div className="nano-key">^\\<span> Replace</span></div>
                  <div className="nano-key">^U<span> Paste</span></div>
                  <div className="nano-key">^J<span> Justify</span></div>
                  <div className="nano-key">^_<span> Go To Line</span></div>
                </div>
              </div>
            </div>
          ) : (
            /* Standard CLI History */
            <>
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
            </>
          )}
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
            <span>Gunakan `nano file.txt` untuk membuat atau mengedit teks secara interaktif.</span>
          </div>
          <div className="tip-item">
            <Sparkles size={16} className="text-gradient-cyan" />
            <span>Coba ketik `sudo apt update && sudo apt install nmap` lalu jalankan `nmap localhost`.</span>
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
          background: #020204 !important;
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
          height: 460px;
          overflow-y: auto;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          background: #020204;
          position: relative;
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

        /* GNU Nano Editor Styles */
        .nano-editor-wrapper {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          background: #020204;
          color: #f3f4f6;
          z-index: 10;
        }

        .nano-header {
          background: #f3f4f6;
          color: #020204;
          padding: 0.25rem 1rem;
          display: flex;
          justify-content: space-between;
          font-weight: bold;
          font-size: 0.8rem;
          flex-shrink: 0;
        }

        .nano-header-filename {
          text-overflow: ellipsis;
          overflow: hidden;
          white-space: nowrap;
          max-width: 50%;
        }

        .nano-body-content {
          flex-grow: 1;
          position: relative;
          background: #020204;
          padding: 0.5rem;
          overflow: hidden;
        }

        .nano-textarea {
          width: 100%;
          height: 100%;
          background: transparent;
          border: none;
          outline: none;
          color: #f3f4f6;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.9rem;
          resize: none;
          line-height: 1.5;
        }

        .nano-textarea-disabled {
          width: 100%;
          height: 100%;
          color: #9ca3af;
          white-space: pre-wrap;
        }

        .nano-prompts-bar {
          background: #0c0d14;
          padding: 0.35rem 1rem;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          font-size: 0.85rem;
          flex-shrink: 0;
        }

        .nano-prompt-line {
          color: #fbbf24;
          display: flex;
          gap: 0.5rem;
          align-items: center;
        }

        .nano-prompt-input {
          background: transparent;
          border: none;
          outline: none;
          color: #f3f4f6;
          font-family: 'JetBrains Mono', monospace;
          font-size: 0.85rem;
          flex-grow: 1;
          caret-color: var(--primary);
        }

        .nano-footer {
          background: #0c0d14;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          padding: 0.5rem 1rem;
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
          flex-shrink: 0;
        }

        .nano-footer-row {
          display: flex;
          justify-content: space-between;
        }

        .nano-key {
          font-weight: bold;
          color: #00f2fe;
          font-size: 0.75rem;
          width: 16%;
        }

        .nano-key span {
          color: #a9b1d6;
          font-weight: normal;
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
