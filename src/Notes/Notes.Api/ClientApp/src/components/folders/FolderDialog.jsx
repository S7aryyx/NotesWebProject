export default function FolderDialog({ open, onClose, onSubmit, title, setTitle, busy }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onSubmit={onSubmit} onClick={event => event.stopPropagation()}>
        <h2>Новая папка</h2>
        <p>Введите название папки.</p>
        <input autoFocus value={title} onChange={event => setTitle(event.target.value)}
          placeholder="Например, Учёба" required />
        <div className="modal-actions">
          <button type="button" className="secondary" onClick={onClose}>Отмена</button>
          <button className="primary" disabled={busy}>Создать папку</button>
        </div>
      </form>
    </div>
  );
}
