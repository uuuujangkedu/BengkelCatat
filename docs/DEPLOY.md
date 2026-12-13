# Deploy
Hanya dengan persetujuan pemilik. Sumber: https://laravel.com/rust/docs/deployment

## Pilihan (pemilik memutuskan; cek biaya terbaru dulu)
- A. Laravel Cloud: push ke Git, paling sedikit urusan server.
- B. VPS Linux + MySQL: lebih banyak dirawat sendiri.

## Environment produksi
APP_ENV=production, APP_DEBUG=false, APP_KEY baru (berbeda dari lokal), APP_URL, DATABASE_URL.

## A. Laravel Cloud
Build:

    cargo build --release
    npm ci && npm run build

Deploy:

    bengkel-catat migrate --force

## B. VPS
- Build di Linux (server atau CI). Hasil build Windows tidak jalan di Linux.
- `cargo build --release` dan `npm ci && npm run build`
- Taruh binary bersama folder public/, resources/views/, storage/.
- `./bengkel-catat key:generate --show` untuk APP_KEY.
- `./bengkel-catat migrate --force`
- Jalankan lewat systemd, di belakang reverse proxy dengan HTTPS (atur trusted proxies).

## Setelah deploy
Cek /up mengembalikan 200, login, catat satu servis contoh. Atur backup database harian dan coba pulihkan sekali.
