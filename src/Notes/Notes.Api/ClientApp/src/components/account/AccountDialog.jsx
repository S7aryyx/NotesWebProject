import { formatDate } from "../../services/api";

export default function AccountDialog({ open, onClose, user, goToPayments, logout }) {
  if (!open) return null;
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <section className="modal account-modal" onClick={event => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose}>×</button>
        <div className="avatar large">{(user?.login || "U").slice(0, 1).toUpperCase()}</div>
        <h2>{user?.login}</h2>
        <p className="muted">{user?.email}</p>
        <div className="account-info">
          <span>ID</span><b>{user?.id}</b>
          <span>Создан</span><b>{formatDate(user?.createdAt)}</b>
        </div>
        <button className="secondary full" onClick={goToPayments}>Управление доступом</button>
        <button className="danger full" onClick={logout}>Выйти из аккаунта</button>
      </section>
    </div>
  );
}
