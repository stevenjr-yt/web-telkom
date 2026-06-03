-- Tabel Profil Pengguna (untuk menentukan Admin)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  full_name text,
  role text default 'student' check (role in ('admin', 'student')),
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Mengaktifkan Row Level Security (RLS) pada profiles
alter table public.profiles enable row level security;

-- Policy untuk profiles
create policy "Profil dapat dibaca oleh siapa saja" on public.profiles
  for select using (true);

create policy "Pengguna dapat memperbarui profil mereka sendiri" on public.profiles
  for update using (auth.uid() = id);

-- Tabel Modul Pembelajaran
create table if not exists public.modules (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  slug text unique not null,
  description text,
  category text not null, -- WSL, Linux Basic, Networking, dll.
  difficulty text not null check (difficulty in ('Basic', 'Intermediate', 'Advanced')),
  content text not null, -- Markdown format
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  created_by uuid references public.profiles(id)
);

-- Mengaktifkan RLS pada modules
alter table public.modules enable row level security;

-- Policy untuk modules
create policy "Modul dapat dibaca secara publik" on public.modules
  for select using (true);

create policy "Hanya Admin yang dapat memodifikasi modul" on public.modules
  for all using (
    exists (
      select 1 from public.profiles
      where profiles.id = auth.uid() and profiles.role = 'admin'
    )
  );

-- Trigger otomatis untuk membuat profil baru saat user mendaftar di Supabase Auth
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', 'Siswa SMK Telkom'),
    coalesce(new.raw_user_meta_data->>'role', 'student')
  );
  return new;
end;
$$ language plpgsql security definer;

-- Hapus trigger jika sudah ada sebelum membuatnya lagi
drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Sisipkan data modul awal sebagai contoh/mock untuk LKS Lampung
-- WSL Setup Module
insert into public.modules (title, slug, description, category, difficulty, content)
values (
  'Panduan Setup WSL (Windows Subsystem for Linux)',
  'setup-wsl-windows',
  'Langkah demi langkah mengaktifkan dan mengonfigurasi WSL2 dengan Ubuntu di Windows untuk persiapan LKS.',
  'WSL',
  'Basic',
  E'# Panduan Lengkap Instalasi WSL 2 dengan Ubuntu\n\nSelamat datang di panduan persiapan **LKS Provinsi Lampung**! Sebelum kita masuk ke perintah Linux, kita perlu menyiapkan lingkungan pengembangan Linux di dalam Windows kita menggunakan **WSL (Windows Subsystem for Linux)**.\n\n## Prasyarat\n- Windows 10 versi 2004 ke atas (Build 19041 ke atas) atau Windows 11.\n- Virtualisasi diaktifkan di BIOS (biasanya sudah aktif di laptop modern).\n\n## Langkah 1: Mengaktifkan WSL\nBuka **PowerShell** sebagai Administrator (Run as Administrator) dan ketikkan perintah berikut:\n\n```powershell\nwsl --install\n```\n\nPerintah ini akan secara otomatis mendownload kernel Linux WSL terbaru, mengaktifkan fitur opsional Windows yang diperlukan, dan mengunduh distribusi **Ubuntu** secara default.\n\n## Langkah 2: Restart Komputer\nSetelah proses instalasi selesai, Anda **harus** merestart komputer Anda untuk menyelesaikan instalasi.\n\n## Langkah 3: Konfigurasi User & Password\nSetelah restart, jendela Ubuntu terminal akan otomatis terbuka. Jika tidak, cari "Ubuntu" di Start Menu.\nTunggu beberapa menit sampai proses inisialisasi selesai. Anda akan diminta memasukkan:\n1. **Enter new UNIX username**: Masukkan username Anda (gunakan huruf kecil tanpa spasi, misal: `steve` atau `lksstudent`).\n2. **New password**: Ketik sandi baru Anda (catatan: karakter sandi *tidak akan terlihat* di layar saat diketik demi keamanan, ketik saja lalu tekan Enter).\n3. **Retype new password**: Ulangi sandi Anda.\n\n## Langkah 4: Update Sistem\nSetelah masuk ke terminal Ubuntu, lakukan pembaruan sistem dengan menjalankan perintah:\n\n```bash\nsudo apt update && sudo apt upgrade -y\n```\n\nSelamat! WSL 2 Ubuntu Anda sekarang sudah siap digunakan untuk belajar perintah-perintah Linux dasar!'
) on conflict (slug) do nothing;

-- Basic Linux Commands Module
insert into public.modules (title, slug, description, category, difficulty, content)
values (
  'Perintah Dasar Linux (Basic Commands)',
  'perintah-dasar-linux',
  'Belajar perintah wajib navigasi dan manajemen file di Linux seperti cd, ls, mkdir, pwd, dan nano.',
  'Linux Basic',
  'Basic',
  E'# Belajar Perintah Dasar Linux\n\nUntuk menguasai LKS Bidang IT Network Systems Administration atau Cyber Security, menguasai CLI (Command Line Interface) Linux adalah hal yang **wajib**. Berikut adalah perintah-perintah dasar yang harus Anda kuasai di terminal Ubuntu Anda.\n\n## 1. Navigasi Direktori\n\n### `pwd` (Print Working Directory)\nDigunakan untuk mengetahui di direktori (folder) mana Anda berada saat ini.\n```bash\npwd\n# Output contoh: /home/steve\n```\n\n### `ls` (List)\nDigunakan untuk melihat isi dari direktori.\n- `ls` : Melihat file biasa.\n- `ls -l` : Melihat detail file (permissions, owner, size).\n- `ls -a` : Melihat semua file termasuk file tersembunyi (file berawalan titik seperti `.bashrc`).\n```bash\nls -la\n```\n\n### `cd` (Change Directory)\nDigunakan untuk berpindah folder.\n- `cd nama_folder` : Masuk ke folder tujuan.\n- `cd ..` : Naik satu tingkat ke folder di atasnya.\n- `cd ~` : Kembali ke folder home pengguna.\n```bash\ncd /var/www/html\n```\n\n## 2. Manajemen File dan Direktori\n\n### `mkdir` (Make Directory)\nDigunakan untuk membuat folder baru.\n```bash\nmkdir LKS-Project\n```\n\n### `touch`\nDigunakan untuk membuat file kosong baru.\n```bash\ntouch script.sh\n```\n\n### `cp` (Copy)\nDigunakan untuk menyalin file atau folder.\n- `cp file.txt tujuan/` : Menyalin file ke folder tujuan.\n- `cp -r folder_asal/ folder_tujuan/` : Menyalin folder beserta seluruh isinya.\n```bash\ncp script.sh backup_script.sh\n```\n\n### `mv` (Move / Rename)\nDigunakan untuk memindahkan file atau mengganti nama file.\n```bash\nmv backup_script.sh /tmp/    # Memindahkan file\nmv script.sh main.sh         # Mengubah nama file\n```\n\n### `rm` (Remove)\nDigunakan untuk menghapus file atau folder.\n- `rm file.txt` : Menghapus file.\n- `rm -rf nama_folder` : Menghapus folder beserta isinya secara paksa (hati-hati!).\n```bash\nrm main.sh\n```\n\n## 3. Melihat Isi File\n\n### `cat`\nMenampilkan seluruh isi file ke layar terminal.\n```bash\ncat /etc/hostname\n```\n\n### `less` atau `more`\nMelihat isi file panjang halaman per halaman (tekan `q` untuk keluar).\n```bash\nless /var/log/syslog\n```\n\n## 4. Mengedit File dengan `nano`\nEditor teks terminal yang sangat mudah digunakan.\n```bash\nnano konfigurasi.conf\n```\n- Untuk menyimpan: Tekan `Ctrl + O`, lalu `Enter`.\n- Untuk keluar: Tekan `Ctrl + X`.'
) on conflict (slug) do nothing;
