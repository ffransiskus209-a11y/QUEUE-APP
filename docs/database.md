# Database QueueApp

Dokumen ini menjelaskan schema database QueueApp: dua tabel, alasan setiap kolom, dan keputusan desain yang diambil pada Minggu 10.

## ERD

Kedua tabel **tidak dihubungkan foreign key**. Alasannya dijelaskan di bagian "Mengapa tanpa foreign key".

## Tabel `users`

Disiapkan untuk login pada Minggu 13. Belum dipakai endpoint mana pun pada Minggu 10.

| Kolom           | Tipe                          | Keterangan                                                                                                                                                                                                       |
| --------------- | ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`            | `INT UNSIGNED AUTO_INCREMENT` | Primary key. Tidak ada id negatif; 4 miliar baris jauh lebih dari cukup. MySQL yang menentukan nilainya, sehingga dua permintaan bersamaan tidak mungkin mendapat id yang sama.                                  |
| `name`          | `VARCHAR(100)`                | Nama tampilan petugas.                                                                                                                                                                                           |
| `email`         | `VARCHAR(150)`                | Unik (`uq_users_email`). Satu email satu akun. Constraint dijaga database, bukan kode — validasi di server bisa dilewati lewat SQL langsung atau bug.                                                            |
| `password_hash` | `CHAR(60)`                    | Hash bcrypt selalu tepat 60 karakter. Namanya `password_hash`, bukan `password`, supaya tidak pernah ada yang tergoda menyimpan kata sandi apa adanya (NFR-03). Pengisian dan pemeriksaannya dibangun Minggu 13. |
| `role`          | `ENUM('USER','ADMIN')`        | Daftar peran sah dijaga database. Salah ketik seperti `'ADMIM'` ditolak, bukan diterima diam-diam lalu menjadi bug perizinan.                                                                                    |
| `created_at`    | `TIMESTAMP`                   | Default `CURRENT_TIMESTAMP`.                                                                                                                                                                                     |

## Tabel `queues`

Inti aplikasi. Menyimpan antrean yang dibaca manusia sebagai `A001`, `A002`, dst.

| Kolom          | Tipe                                   | Keterangan                                                                                                                                                                                                                                                                                                                                                          |
| -------------- | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`           | `INT UNSIGNED AUTO_INCREMENT`          | Primary key.                                                                                                                                                                                                                                                                                                                                                        |
| `queue_number` | `VARCHAR(10) NULL`                     | Nomor yang dibaca manusia (PRD 29). Diturunkan dari `id`, sehingga keduanya tidak akan pernah berbeda. **Boleh NULL** — lihat penjelasan di bawah. Unik (`uq_queues_queue_number`) sebagai jaring pengaman terakhir.                                                                                                                                                |
| `status`       | `ENUM('WAITING','CALLED','COMPLETED')` | Tiga status FR-03, dan hanya tiga. Perpindahan antar status dijaga service, karena ia soal urutan kejadian — tidak dapat dinyatakan sebagai constraint kolom. Default `WAITING`.                                                                                                                                                                                    |
| `created_at`   | `TIMESTAMP`                            | Default `CURRENT_TIMESTAMP`.                                                                                                                                                                                                                                                                                                                                        |
| `called_at`    | `TIMESTAMP NULL`                       | Null berarti "belum terjadi". Antrean yang belum dipanggil memang tidak punya waktu dipanggil. Mengisinya dengan tanggal palsu seperti `1970-01-01` akan membuat laporan Minggu 14 menghitung yang tidak pernah terjadi. `DEFAULT NULL` ditulis eksplisit karena kolom TIMESTAMP pertama di sebuah tabel bisa mendapat `CURRENT_TIMESTAMP` otomatis bila dibiarkan. |
| `completed_at` | `TIMESTAMP NULL`                       | Sama seperti `called_at`.                                                                                                                                                                                                                                                                                                                                           |

### Mengapa `queue_number` boleh NULL

Nomor antrean baru dapat dihitung **sesudah** MySQL menentukan `id`. Jadi barisnya masuk lebih dulu tanpa nomor, lalu langsung diperbarui:

1. `INSERT INTO queues (status) VALUES ('WAITING')` → MySQL memberi `id`.
2. `UPDATE queues SET queue_number = ? WHERE id = ?` → nomor diisikan dari `id`.

NULL-nya hanya hidup selama dua pernyataan SQL berturut-turut. Lihat `createQueue` pada `server/src/services/queueService.js`.

`UNIQUE` tetap dipasang sebagai jaring pengaman: seandainya ada yang keliru memasukkan nomor kembar, database menolaknya. MySQL mengizinkan NULL berulang pada kolom UNIQUE — hanya nilai isi yang diperiksa keunikannya.

### Mengapa nomor diturunkan dari `id`

Menghitung nomor sendiri sebelum INSERT — misalnya dengan `SELECT MAX(id) + 1` — terlihat lebih ringkas tetapi salah pada dua keadaan:

- Dua permintaan yang datang bersamaan dapat menghitung angka yang sama.
- Baris yang pernah dihapus membuat nomornya terpakai ulang.

Membiarkan MySQL yang menentukan `id` menghilangkan keduanya.

## Index `idx_queues_status_created`

```sql
KEY idx_queues_status_created (status, created_at)
```
