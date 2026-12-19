export default function FolderTree({ folders, view, selectedFolderId, selectView, parentId = null, level = 0 }) {
  const children = folders.filter(folder => (folder.parentFolderId || null) === parentId);

  return children.map(folder => (
    <div key={folder.id}>
      <button
        className={`tree-item ${view === "folder" && selectedFolderId === folder.id ? "active" : ""}`}
        style={{ paddingLeft: 12 + level * 16 }}
        onClick={() => selectView("folder", folder.id)}
      >
        <span>▰</span>
        <span className="tree-name">{folder.title}</span>
      </button>
      <FolderTree
        folders={folders}
        view={view}
        selectedFolderId={selectedFolderId}
        selectView={selectView}
        parentId={folder.id}
        level={level + 1}
      />
    </div>
  ));
}
