# Aturan Agent (pelengkap AGENTS.md bawaan)

## Dokumentasi
Jangan menebak API dari ingatan atau dari Laravel PHP. Jalankan
`node .agents/skills/writing-laravel-rust-apps/scripts/docs-path.mjs`,
baca `<docs>/documentation.md`, lalu panduan fitur terkait sebelum menulis kode.
Pakai skill di .agents/skills/ sesuai bidangnya.

## Cara kerja
- Satu tugas, satu commit. Tulis tes untuk tiap perilaku.
- Sebelum mencentang: `cargo fmt`, `cargo clippy --all-targets`, `cargo test`, `npm run types:check`, `npm run check`.
- Jangan menambah fitur atau dependensi di luar dokumen tanpa izin.
- Jika dokumen bertentangan dengan framework, berhenti dan laporkan.
- Gagal 3 kali pada masalah yang sama: berhenti, laporkan error lengkap dan yang sudah dicoba.
- Jangan upgrade laravel-rust tanpa izin (beta, bisa merusak). Commit Cargo.lock.

## Konvensi
Kode bahasa Inggris, antarmuka bahasa Indonesia. Pemilik pemula di Rust: jelaskan singkat setiap perubahan.

## Larangan
- Jangan commit rahasia.
- Jangan hapus data di luar database lokal/tes. Pastikan tes tidak memakai database utama.
- Jangan jalankan `cargo clean` tanpa `--workspace`.
- Data contoh harus palsu.
