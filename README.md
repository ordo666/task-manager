# Task Manager (React, Node.js, Socket.IO)

Fitur: papan Kanban, drag & drop (mouse dan sentuh), label, filter, dan sinkronisasi real-time.

## Menjalankan (Node.js 20+)
    npm run setup
    npm run dev
Buka http://localhost:5173 di dua tab untuk mencoba sinkronisasi.

## Struktur
- server/index.js : Express + Socket.IO, data disimpan di server/data.json
- client/src/App.jsx : antarmuka React

## Event Socket.IO
- Klien ke server: task:create, task:update, task:move, task:delete
- Server ke klien: board (seluruh papan), online (jumlah koneksi)

## Konfigurasi
- Server: PORT, CLIENT_ORIGIN
- Klien: VITE_SERVER_URL

## Sebelum dipakai publik
Belum ada autentikasi. Tambahkan login, rate limit, dan database (mis. PostgreSQL atau MongoDB).
