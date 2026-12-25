# Task Manager App
![Tampilan aplikasi](screenshot.png)
**Demo:** https://warm-tapioca-ebfb5e.netlify.app

Aplikasi papan Kanban dengan drag & drop, label, dan sinkronisasi real-time.

## Fitur
- Tambah, ubah, dan hapus tugas
- Drag & drop antar kolom (mouse dan sentuh)
- Label (bug, fitur, desain, urgent) dan filter
- Sinkronisasi real-time antar tab dan pengguna
- Indikator status koneksi dan jumlah koneksi online

## Teknologi
- Frontend: React, Vite, @hello-pangea/dnd
- Backend: Node.js, Express, Socket.IO
- Penyimpanan: file JSON

## Menjalankan
Butuh Node.js 20 ke atas.

```bash
git clone https://github.com/ordo666/task-manager.git
cd task-manager
npm run setup
npm run dev
```

Buka http://localhost:5173 di dua tab untuk mencoba sinkronisasi.

## Cara Kerja
1. Klien mengirim aksi (`task:create`, `task:update`, `task:move`, `task:delete`).
2. Server memvalidasi, memperbarui data, lalu menyimpannya.
3. Server menyiarkan papan terbaru ke semua klien lewat event `board`.

## Konfigurasi
| Variabel | Bagian | Default |
|---|---|---|
| `PORT` | server | `4000` |
| `CLIENT_ORIGIN` | server | `http://localhost:5173` |
| `VITE_SERVER_URL` | client | `http://localhost:4000` |

## Rencana Pengembangan
- [ ] Login pengguna
- [ ] Database (MongoDB atau PostgreSQL)
- [ ] Tenggat waktu
- [ ] Banyak papan