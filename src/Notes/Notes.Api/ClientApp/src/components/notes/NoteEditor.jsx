import { formatDate } from "../../services/api";

export default function NoteEditor({
  selectedNoteId, isNewNote, currentNote, busy, noteAction, deleteNote,
  saveNote, title, setTitle, noteType, setNoteType, noteFolderId,
  setNoteFolderId, folders, content, setContent, newNote
}) {
  return (
    <section className="editor-panel">
      {!selectedNoteId && !isNewNote ? (
        <div className="empty-editor">
          <div className="empty-icon">✎</div>
          <h2>Выберите заметку</h2>
          <p>Или создайте новую, чтобы начать записывать идеи.</p>
          <button className="primary" onClick={newNote}>Создать заметку</button>
        </div>
      ) : (
        <div className="editor">
          <div className="editor-toolbar">
            <span>{isNewNote ? "Новая заметка" : `Изменено: ${formatDate(currentNote?.updatedAt)}`}</span>
            <div className="top-actions">
              {!isNewNote && <>
                <button className="secondary" onClick={() => noteAction("favorite")}>
                  {currentNote?.isFavorite ? "★ Избранное" : "☆ В избранное"}
                </button>
                <button className="secondary"
                  onClick={() => noteAction(currentNote?.isArchive ? "restore" : "archive")}>
                  {currentNote?.isArchive ? "Восстановить" : "В архив"}
                </button>
                <button className="danger" onClick={deleteNote}>Удалить</button>
              </>}
              <button className="primary" disabled={busy} onClick={saveNote}>Сохранить</button>
            </div>
          </div>

          <input className="note-title" value={title}
            onChange={event => setTitle(event.target.value)} placeholder="Название заметки" />

          <div className="editor-meta">
            <select value={noteType} onChange={event => setNoteType(event.target.value)}>
              <option value="personal">Личное</option><option value="work">Работа</option>
              <option value="study">Учёба</option><option value="project">Проект</option>
              <option value="other">Другое</option>
            </select>
            <select value={noteFolderId || ""}
              onChange={event => setNoteFolderId(event.target.value || null)}>
              <option value="">Без папки</option>
              {folders.map(folder => <option key={folder.id} value={folder.id}>{folder.title}</option>)}
            </select>
          </div>

          <textarea className="note-content" value={content}
            onChange={event => setContent(event.target.value)} placeholder="Начните писать..." />
        </div>
      )}
    </section>
  );
}
