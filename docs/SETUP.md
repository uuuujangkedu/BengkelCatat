# Setup (Windows, PowerShell)
Laravel Rust masih beta. Sumber: https://laravel.com/rust/docs/installation

## 1. Prasyarat
Cek dulu: `rustc --version` (minimal 1.99), `node --version`, `git --version`, `mysql --version`.
Yang belum ada dipasang (minta izin pemilik dulu):

    winget install Rustlang.Rustup
    winget install OpenJS.NodeJS.LTS
    winget install Git.Git
    rustup update

Rust di Windows juga butuh Visual Studio C++ Build Tools. MySQL Server dipasang pemilik bila belum ada.

## 2. Laravel CLI
    powershell -ExecutionPolicy Bypass -c "irm https://laravel.com/install.ps1 | iex"
Buka terminal baru. `laravel --version` harus diawali "Laravel CLI" (bisa bentrok dengan Herd/Composer).

## 3. Buat proyek
    laravel new bengkel-catat --rust
    cd bengkel-catat
Buat folder `docs/` dan pindahkan semua file .md dari folder induk ke sana.
Jangan menimpa AGENTS.md, CLAUDE.md, atau .agents/ bawaan.

## 4. Database MySQL
- Di Cargo.toml, ganti fitur `database-postgres` pada `laravel-rust` menjadi `database-mysql`.
- Di .env: `DB_CONNECTION=mysql` dan `DATABASE_URL=mysql://USER:PASSWORD@127.0.0.1:3306/bengkel_catat`
- Kata sandi diisi pemilik. .env tidak boleh di-commit.
- Jalankan `laravel migrate`.

## 5. Verifikasi
    cargo test
    npm run check
    laravel dev
Buka http://127.0.0.1:8000. Lalu `git init` (bila belum) dan commit awal.
