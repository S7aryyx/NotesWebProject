export default function Sidebar({
  collapsed, setCollapsed, newNote, openFolderDialog, view, selectView,
  folderTree, showAccount, user
}) {
  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="side-head">
        <a className="brand" href="/">
          <img className="brand-icon" src="/favicon.ico" alt="Notes" />
          {!collapsed && "Notes"}
        </a>
        <button className="icon-btn" onClick={() => setCollapsed(!collapsed)}>☰</button>
      </div>

      <div className="side-actions">
        <button className="primary full" onClick={newNote}>＋ <span>Новая заметка</span></button>
        <button className="secondary full" onClick={openFolderDialog}>＋ <span>Новая папка</span></button>
      </div>

      <div className="nav-caption">БИБЛИОТЕКА</div>
      <nav className="tree">
        <button className={`tree-item ${view === "all" ? "active" : ""}`}
          onClick={() => selectView("all")}>▤ <span className="tree-name">Все заметки</span></button>
        <button className={`tree-item ${view === "favorite" ? "active" : ""}`}
          onClick={() => selectView("favorite")}>☆ <span className="tree-name">Избранное</span></button>
        <button className={`tree-item ${view === "archive" ? "active" : ""}`}
          onClick={() => selectView("archive")}>▣ <span className="tree-name">Архив</span></button>
        <div className="tree-divider" />
        {folderTree}
      </nav>

      <button className="account-button" onClick={showAccount}>
        <span className="avatar">{(user?.login || "U").slice(0, 1).toUpperCase()}</span>
        {!collapsed && (
          <span className="account-text">
            <b>{user?.login || "Пользователь"}</b>
            <small>{user?.email || ""}</small>
          </span>
        )}
      </button>
    </aside>
  );
}
