# PRD: Catatan Servis Bengkel Motor (nama sementara: BengkelCatat)

## Masalah (asumsi, belum divalidasi)
Bengkel kecil mencatat servis di buku atau tidak sama sekali. Riwayat motor hilang dan pelanggan tidak diingatkan untuk kembali.

## Pengguna
- Pemilik: semua akses, kelola akun mekanik.
- Mekanik/kasir: cari motor, catat servis, kirim pengingat.

## Tujuan v1
- Catat servis baru dalam waktu di bawah 1 menit dari HP.
- Pemilik melihat siapa yang perlu diingatkan hari ini.

## Fitur v1
| ID | Fitur | Kriteria selesai |
|----|-------|------------------|
| F1 | Login | Email + password; tiap bengkel hanya melihat datanya sendiri |
| F2 | Pelanggan & motor | Nama, no. WA, plat, merek/tipe. Plat unik per bengkel; pencarian abaikan spasi dan huruf besar/kecil |
| F3 | Catat servis | Tanggal, odometer, pekerjaan, biaya (rupiah bulat), tanggal pengingat (default +60 hari, bisa diubah/dikosongkan) |
| F4 | Riwayat | Per motor, terbaru di atas |
| F5 | Pengingat | Daftar jatuh tempo hari ini dan terlambat; tombol membuka wa.me berisi pesan siap kirim; bisa ditandai terkirim |

Servis baru untuk motor yang sama menutup pengingat lamanya.

## Di luar v1
Kirim WA otomatis, stok sparepart, pembayaran online, aplikasi native, multi-cabang.

## Non-fungsional
- Mobile-first (lebar 360px), bahasa Indonesia, zona waktu Asia/Jakarta.
- Dibangun dengan Laravel Rust; dipasang di Laravel Cloud atau VPS Linux.
- Nomor WA pelanggan adalah data pribadi: hanya tampil untuk bengkel pemiliknya, tidak masuk log.

## Validasi (dikerjakan manusia)
Tanya 5 bengkel. Lanjut bila minimal 2 mau mencoba berbayar (harga uji Rp50.000/bulan).
