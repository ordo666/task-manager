import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';

const socket = io(import.meta.env.VITE_SERVER_URL || 'http://localhost:4000');
const COLUMNS = { todo: 'Akan dikerjakan', doing: 'Sedang dikerjakan', done: 'Selesai' };
const LABELS = ['bug', 'fitur', 'desain', 'urgent'];

function TaskForm({ initial, submitText, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [labels, setLabels] = useState(initial?.labels ?? []);
  const toggle = (l) =>
    setLabels(labels.includes(l) ? labels.filter((x) => x !== l) : [...labels, l]);

  const submit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSubmit({ title, labels });
    setTitle('');
    setLabels([]);
  };

  return (
    <form className="form" onSubmit={submit}>
      <input value={title} onChange={(e) => setTitle(e.target.value)}
        placeholder="Judul tugas" aria-label="Judul tugas" maxLength={200} />
      <div className="row">
        {LABELS.map((l) => (
          <button type="button" key={l} className={`label ${l}`}
            aria-pressed={labels.includes(l)} onClick={() => toggle(l)}>{l}</button>
        ))}
      </div>
      <div className="row">
        <button className="primary">{submitText}</button>
        {onCancel && <button type="button" onClick={onCancel}>Batal</button>}
      </div>
    </form>
  );
}

function Card({ task, index, disabled }) {
  const [editing, setEditing] = useState(false);
  return (
    <Draggable draggableId={task.id} index={index} isDragDisabled={disabled || editing}>
      {(p) => (
        <article className="card" ref={p.innerRef} {...p.draggableProps} {...p.dragHandleProps}>
          {editing ? (
            <TaskForm initial={task} submitText="Simpan" onCancel={() => setEditing(false)}
              onSubmit={(data) => {
                socket.emit('task:update', { id: task.id, ...data });
                setEditing(false);
              }} />
          ) : (
            <>
              <p>{task.title}</p>
              <div className="row">
                {task.labels.map((l) => <span key={l} className={`label ${l}`}>{l}</span>)}
              </div>
              <div className="row actions">
                <button disabled={disabled} onClick={() => setEditing(true)}>Ubah</button>
                <button disabled={disabled}
                  onClick={() => confirm('Hapus tugas ini?') && socket.emit('task:delete', { id: task.id })}>
                  Hapus
                </button>
              </div>
            </>
          )}
        </article>
      )}
    </Draggable>
  );
}

export default function App() {
  const [board, setBoard] = useState({ todo: [], doing: [], done: [] });
  const [online, setOnline] = useState(0);
  const [connected, setConnected] = useState(socket.connected);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const up = () => setConnected(true);
    const down = () => setConnected(false);
    socket.on('connect', up).on('disconnect', down).on('board', setBoard).on('online', setOnline);
    // Muat ulang koneksi agar data awal tidak terlewat
    socket.disconnect().connect();
    return () => {
      socket.off('connect', up).off('disconnect', down).off('board', setBoard).off('online', setOnline);
    };
  }, []);

  const onDragEnd = ({ source, destination, draggableId }) => {
    if (!destination) return;
    const next = structuredClone(board);
    const [task] = next[source.droppableId].splice(source.index, 1);
    next[destination.droppableId].splice(destination.index, 0, task);
    setBoard(next); // update optimistis, server mengirim versi final
    socket.emit('task:move', { id: draggableId, to: destination.droppableId, index: destination.index });
  };

  return (
    <main>
      <header>
        <h1>Papan Tugas</h1>
        <span role="status" className={connected ? 'status on' : 'status'}>
          {connected ? `Tersambung, ${online} online` : 'Terputus, menyambung ulang…'}
        </span>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter label">
          <option value="">Semua label</option>
          {LABELS.map((l) => <option key={l}>{l}</option>)}
        </select>
      </header>
      {filter && <p>Drag & drop nonaktif selama filter aktif.</p>}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board">
          {Object.entries(COLUMNS).map(([key, name]) => {
            const tasks = board[key].filter((t) => !filter || t.labels.includes(filter));
            return (
              <section key={key} className={`column ${key}`}>
                <h2>{name} <small>{tasks.length}</small></h2>
                <Droppable droppableId={key}>
                  {(p) => (
                    <div className="list" ref={p.innerRef} {...p.droppableProps}>
                      {tasks.map((t, i) => (
                        <Card key={t.id} task={t} index={i} disabled={!connected || !!filter} />
                      ))}
                      {p.placeholder}
                    </div>
                  )}
                </Droppable>
                {connected && (
                  <TaskForm submitText="Tambah tugas"
                    onSubmit={(d) => socket.emit('task:create', { column: key, ...d })} />
                )}
              </section>
            );
          })}
        </div>
      </DragDropContext>
    </main>
  );
}
