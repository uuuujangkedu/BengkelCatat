# BengkelCatat

Aplikasi web mobile-first untuk bengkel motor kecil agar mekanik dan pemilik bisa mencatat servis kurang dari 1 menit dari HP, melihat riwayat servis per motor, dan mengirim pengingat servis jatuh tempo lewat WhatsApp (`wa.me`).

## Fitur v1

- **F1 — Login & Isolasi Bengkel:** masuk dengan email dan kata sandi. Registrasi publik dimatikan; tiap bengkel hanya melihat datanya sendiri (akses lintas bengkel mengembalikan `404`).
- **F2 — Pelanggan & Motor:** simpan nama, nomor WhatsApp (otomatis dinormalisasi ke `62xxxxxxxxxx`), nomor plat (otomatis huruf besar tanpa spasi, unik per bengkel), dan merek/tipe motor. Pencarian mengabaikan spasi dan huruf besar/kecil.
- **F3 — Catat Servis:** tanggal servis (WIB / `Asia/Jakarta`), odometer, pekerjaan, biaya (rupiah bulat tak negatif), dan tanggal pengingat (default `+60 hari`, dapat diubah atau dikosongkan). Servis baru pada motor yang sama otomatis menutup pengingat lamanya.
- **F4 — Riwayat Servis:** daftar riwayat per motor, terbaru di atas.
- **F5 — Pengingat Jatuh Tempo:** daftar pengingat jatuh tempo hari ini dan terlambat (`Asia/Jakarta`), tombol buka `wa.me` berisi pesan siap kirim, dan tombol tandai terkirim.
- **Kelola Staf (Khusus Pemilik):** pemilik (`owner`) dapat menambah atau menghapus akun mekanik/kasir (`staff`) di `/staf`. Akun staf ditolak (`403`).

## Stack Teknologi

- **Backend:** Laravel for Rust (`laravel-rust 0.3`, Rust ≥ 1.99)
- **Database:** MySQL 8+ / MariaDB 11+
- **Frontend:** Inertia v3 + React + TypeScript + Tailwind CSS v4 (mobile-first, lebar 360px)

## Prasyarat

- Rust `1.99+` (`rustc --version`) + Visual Studio C++ Build Tools (khusus Windows)
- Node.js LTS `22+` (`node --version`)
- Git
- MySQL 8+ atau MariaDB 11+
- Laravel CLI (`laravel --version` diawali `Laravel CLI`)

## Instalasi Lokal

1. Clone repositori dan masuk ke folder proyek:

   ```bash
   git clone git@github.com:uuuujangkedu/BengkelCatat.git bengkel-catat
   cd bengkel-catat
   ```

2. Pasang dependensi frontend:

   ```bash
   npm install
   ```

3. Salin `.env.example` menjadi `.env`, lalu sesuaikan kredensial MySQL lokal:

   ```bash
   cp .env.example .env
   ```

   Pastikan baris database di `.env` mengarah ke database lokal:

   ```ini
   APP_NAME=BengkelCatat
   DB_CONNECTION=mysql
   DATABASE_URL=mysql://USER:PASSWORD@127.0.0.1:3306/bengkel_catat
   ```

   > Gunakan skema `mariadb://...` jika server database Anda adalah MariaDB. Jangan pernah commit `.env` atau `.env.testing` ke Git.

4. Buat `APP_KEY` baru jika masih kosong:

   ```bash
   laravel key:generate
   ```

5. Buat database kosong di MySQL, lalu jalankan migrasi:

   ```bash
   mysql -u root -e "CREATE DATABASE IF NOT EXISTS bengkel_catat CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
   laravel migrate
   ```

6. Buat bengkel pertama beserta akun pemilik lewat perintah konsol:

   ```bash
   laravel workshop:create
   ```

   Atau non-interaktif dengan flag:

   ```bash
   laravel workshop:create \
     --name "Bengkel Maju Jaya" \
     --phone "081234567890" \
     --owner-name "Nama Pemilik" \
     --email "pemilik@bengkel.id" \
     --password "kata-sandi-kuat"
   ```

   *(Opsional untuk uji coba lokal)* Isi data contoh palsu dengan seeder:

   ```bash
   laravel db:seed
   ```

   Akun contoh palsu dari seeder:
   - Pemilik: `pemilik@contoh.test` / `password`
   - Mekanik: `mekanik@contoh.test` / `password`

## Menjalankan Aplikasi

Mode pengembangan (backend + Vite hot reload):

```bash
laravel dev
```

Buka `http://127.0.0.1:8000` di browser (atau gunakan mode tampilan mobile `360px` di DevTools).

Build aset produksi frontend:

```bash
npm run build
```

## Pengujian & Pemeriksaan Kualitas

Siapkan `.env.testing` yang menunjuk ke database tes terpisah (mis. `bengkel_catat_test`) agar tes tidak pernah menyentuh database utama:

```ini
APP_NAME=BengkelCatat
APP_ENV=testing
DB_CONNECTION=mysql
DATABASE_URL=mysql://USER:PASSWORD@127.0.0.1:3306/bengkel_catat_test
```

Jalankan seluruh verifikasi:

```bash
cargo fmt --check
cargo clippy --all-targets
cargo test
npm run types:check
npm run check
```

## Backup & Pemulihan Database

### Backup Manual (MySQL / MariaDB)

Jalankan `mysqldump` (atau `mariadb-dump`) dengan `--single-transaction` agar backup konsisten tanpa mengunci tabel InnoDB:

```bash
mkdir -p backups
mysqldump --single-transaction --routines --triggers \
  -h 127.0.0.1 -u USER -p bengkel_catat | gzip > backups/bengkel_catat_$(date +%Y%m%d_%H%M%S).sql.gz
```

Di PowerShell (Windows):

```powershell
New-Item -ItemType Directory -Force backups | Out-Null
$stamp = Get-Date -Format "yyyyMMdd_HHmmss"
mysqldump --single-transaction -h 127.0.0.1 -u root bengkel_catat > "backups\bengkel_catat_$stamp.sql"
```

### Backup Harian Otomatis di VPS Linux (Cron)

1. Simpan kredensial backup khusus (user read-only/dump) di file berizin `600`, misalnya `/home/ubuntu/.my.cnf`:

   ```ini
   [mysqldump]
   user=bengkel_backup
   password=ISI_SANDI_KUAT
   host=127.0.0.1
   ```

   ```bash
   chmod 600 /home/ubuntu/.my.cnf
   mkdir -p /home/ubuntu/backups/bengkel-catat
   ```

2. Tambahkan cron harian (misal pukul 02.00 WIB / `19:00 UTC`) dan hapus arsip lebih dari 14 hari (`crontab -e`):

   ```cron
   0 19 * * * mysqldump --defaults-extra-file=/home/ubuntu/.my.cnf --single-transaction bengkel_catat | gzip > /home/ubuntu/backups/bengkel-catat/bengkel_catat_$(date +\%Y\%m\%d).sql.gz && find /home/ubuntu/backups/bengkel-catat -type f -name "*.sql.gz" -mtime +14 -delete
   ```

### Uji Pemulihan (Restore)

Uji hasil backup secara berkala ke **database sementara** (jangan langsung menimpa database produksi sebelum terverifikasi):

```bash
mysql -h 127.0.0.1 -u USER -p -e "CREATE DATABASE IF NOT EXISTS bengkel_catat_restore_test CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
gunzip -c backups/bengkel_catat_YYYYMMDD.sql.gz | mysql -h 127.0.0.1 -u USER -p bengkel_catat_restore_test
mysql -h 127.0.0.1 -u USER -p bengkel_catat_restore_test -e "SHOW TABLES; SELECT COUNT(*) AS total_servis FROM services;"
```

Jika data terbaca lengkap, hapus database sementara:

```bash
mysql -h 127.0.0.1 -u USER -p -e "DROP DATABASE bengkel_catat_restore_test;"
```

## Catatan Keamanan

- Nomor WhatsApp pelanggan hanya ditampilkan untuk bengkel pemiliknya dan tidak dicatat ke log aplikasi.
- Setiap query dan policy dibatasi oleh `workshop_id` pengguna yang login; akses lintas bengkel selalu menghasilkan `404`.
- Endpoint `/login` dibatasi rate limit (5 percobaan gagal per menit per email & IP), history Inertia dienkripsi (`encrypt_history`), dan dibersihkan saat logout.
- Untuk panduan deploy produksi ke VPS Linux / Laravel Cloud, lihat [docs/DEPLOY.md](docs/DEPLOY.md).
