import express from 'express';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { readFileSync, writeFileSync, renameSync, existsSync } from 'node:fs';
import { randomUUID } from 'node:crypto';

const PORT = process.env.PORT || 4000;
const ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const FILE = new URL('./data.json', import.meta.url);
const LABELS = ['bug', 'fitur', 'desain', 'urgent'];
const COLUMNS = ['todo', 'doing', 'done'];

const board = existsSync(FILE)
  ? JSON.parse(readFileSync(FILE, 'utf8'))
  : { todo: [], doing: [], done: [] };

const save = () => {
  const tmp = new URL('./data.tmp', import.meta.url);
  writeFileSync(tmp, JSON.stringify(board, null, 2));
  renameSync(tmp, FILE);
};

const find = (id) => {
  for (const col of COLUMNS) {
    const i = board[col].findIndex((t) => t.id === id);
    if (i >= 0) return { col, i, task: board[col][i] };
  }
};

const clean = (d) => {
  const title = String(d?.title ?? '').trim().slice(0, 200);
  const labels = Array.isArray(d?.labels) ? LABELS.filter((l) => d.labels.includes(l)) : [];
  return title ? { title, labels } : null;
};

const app = express();
const http = createServer(app);
const io = new Server(http, { cors: { origin: ORIGIN } });

// Setiap handler mengembalikan true jika papan berubah
const actions = {
  'task:create': (d) => {
    const data = clean(d);
    if (!data || !COLUMNS.includes(d.column)) return false;
    board[d.column].push({ id: randomUUID(), ...data });
    return true;
  },
  'task:update': (d) => {
    const found = find(d?.id);
    const data = clean(d);
    if (!found || !data) return false;
    Object.assign(found.task, data);
    return true;
  },
  'task:move': (d) => {
    const found = find(d?.id);
    if (!found || !COLUMNS.includes(d.to) || !Number.isInteger(d.index) || d.index < 0) return false;
    board[found.col].splice(found.i, 1);
    board[d.to].splice(d.index, 0, found.task);
    return true;
  },
  'task:delete': (d) => {
    const found = find(d?.id);
    if (!found) return false;
    board[found.col].splice(found.i, 1);
    return true;
  },
};

io.on('connection', (socket) => {
  socket.emit('board', board);
  io.emit('online', io.engine.clientsCount);

  for (const [event, run] of Object.entries(actions)) {
    socket.on(event, (data) => {
      if (run(data)) {
        save();
        io.emit('board', board);
      } else {
        socket.emit('board', board); // kembalikan tampilan klien
      }
    });
  }

  socket.on('disconnect', () => io.emit('online', io.engine.clientsCount));
});

http.listen(PORT, () => console.log(`Server jalan di http://localhost:${PORT}`));
