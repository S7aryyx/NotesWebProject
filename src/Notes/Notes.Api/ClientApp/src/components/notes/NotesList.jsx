import { formatDate, noteTypeName } from "../../services/api";

export default function NotesList({ notes, selectedNoteId, openNote, newNote }) {
  return (
    <section className="notes-panel">
      <div className="panel-head">
        <div><b>Заметки</b><small>{notes.length} шт.</small></div>
        <button className="icon-btn" onClick={newNote}>＋</button>
      </div>
      <div className="notes-list">
        {notes.length === 0
          ? <div className="empty-state">Здесь пока нет заметок</div>
          : notes.map(note => (
            <button key={note.id}
              className={`note-row ${selectedNoteId === note.id ? "active" : ""}`}
              onClick={() => openNote(note)}>
              <b>{note.isFavorite ? "★ " : ""}{note.title}</b>
              <span>{note.content || "Нет текста"}</span>
              <small>{noteTypeName(note.noteType)} · {formatDate(note.updatedAt)}</small>
            </button>
          ))}
      </div>
    </section>
  );
}
