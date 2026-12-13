# Arsitektur

## Stack
Laravel Rust (beta), MySQL, Inertia + React + TypeScript + Tailwind (bawaan proyek). Tanpa queue, tanpa layanan berbayar.
Ikuti struktur folder bawaan proyek.

## Tabel
Semua tabel punya id dan timestamps. Tabel users menyesuaikan bawaan.
- workshops: name, phone
- users: + workshop_id, role (owner|staff)
- customers: workshop_id, name, whatsapp
- motorcycles: workshop_id, customer_id, plate, brand_model; unik (workshop_id, plate)
- services: workshop_id, motorcycle_id, user_id, service_date, odometer, description, cost (rupiah, bilangan bulat tak negatif), remind_on (nullable), reminded_at (nullable), reminder_closed_at (nullable)

## Aturan
- Semua query dibatasi workshop_id user login, ditambah policy. Data bengkel lain menghasilkan 404.
- Plat: huruf besar, tanpa spasi. WA: format 62xxxxxxxxxx.
- "Hari ini" memakai Asia/Jakarta.
- Pengingat jatuh tempo: remind_on <= hari ini, reminded_at dan reminder_closed_at kosong.
- Servis baru menutup pengingat lama motor itu.
- Link: https://wa.me/{nomor}?text={pesan ter-encode}
- Bengkel dan owner dibuat lewat console command; registrasi publik dimatikan.

## Halaman
/login, / (pengingat), /motor (cari), /motor/tambah, /motor/{id}, /motor/{id}/servis/tambah, /staf (owner)
