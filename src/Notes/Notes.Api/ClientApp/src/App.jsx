import { useEffect, useState } from "react";
import { API, request, go } from "./services/api";
import AuthPage from "./components/auth/AuthPage";
import PaymentPage from "./components/payments/PaymentPage";
import Sidebar from "./components/layout/Sidebar";
import FolderTree from "./components/folders/FolderTree";
import NotesList from "./components/notes/NotesList";
import NoteEditor from "./components/notes/NoteEditor";
import FolderDialog from "./components/folders/FolderDialog";
import AccountDialog from "./components/account/AccountDialog";
import Notice from "./components/common/Notice";

function App() {
  const path = window.location.pathname.toLowerCase();
  const [page, setPage] = useState(path.includes("login") ? "login" : path.includes("register") ? "register" : path.includes("payment") ? "payment" : "notes");
  const [user, setUser] = useState(null);
  const [login, setLogin] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const [folders, setFolders] = useState([]);
  const [notes, setNotes] = useState([]);
  const [view, setView] = useState("all");
  const [selectedFolderId, setSelectedFolderId] = useState(null);
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [noteType, setNoteType] = useState("personal");
  const [noteFolderId, setNoteFolderId] = useState(null);
  const [isNewNote, setIsNewNote] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showFolderDialog, setShowFolderDialog] = useState(false);
  const [folderTitle, setFolderTitle] = useState("");
  const [showAccount, setShowAccount] = useState(false);
  const [access, setAccess] = useState(null);
  const [paymentMessage, setPaymentMessage] = useState("");

  async function loadNotesData(userId) {
    const [folderData, noteData] = await Promise.all([
      request(`${API}/folders/${userId}/folder`),
      request(`${API}/notes/${userId}/owner`)
    ]);
    setFolders(Array.isArray(folderData) ? folderData : []);
    setNotes(Array.isArray(noteData) ? noteData : []);
  }

  async function loadAccess() {
    try {
      const data = await request(`${API}/billing/status`);
      setAccess(data);
    } catch (error) {
      if (error.status === 401) go("/login");
      else setPaymentMessage(error.message);
    }
  }

  useEffect(() => {
    if (page === "login" || page === "register") return;
    let active = true;
    async function initialize() {
      try {
        const [accessData] = await Promise.all([
          request(`${API}/billing/status`)
        ]);
        if (!active) return;
        setAccess(accessData);
        // Current API exposes the authenticated user through its cookie.
        // The user DTO is kept in sessionStorage by the login response for UI display only.
        const stored = sessionStorage.getItem("currentUser");
        if (!stored) {
          go("/login");
          return;
        }
        const parsed = JSON.parse(stored);
        if (!parsed?.id) {
          sessionStorage.removeItem("currentUser");
          go("/login");
          return;
        }
        setUser(parsed);
        await loadNotesData(parsed.id);
      } catch (error) {
        if (!active) return;
        if (error.status === 401) go("/login");
        else setMessage(error.message);
      }
    }
    initialize();
    const params = new URLSearchParams(window.location.search);
    if (params.get("payment") === "return") setPaymentMessage("Платёж возвращён. Обновите статус через несколько секунд.");
    return () => { active = false; };
  }, [page]);

  useEffect(() => {
    if (page === "payment" && user) loadAccess();
  }, [page, user]);

  async function submitAuth(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      if (page === "login") {
        const result = await request(`${API}/auth/login`, {
          method: "POST",
          body: JSON.stringify({ login: login.trim(), password })
        });
        sessionStorage.setItem("currentUser", JSON.stringify(result));
        go("/");
      } else {
        await request(`${API}/auth/register`, {
          method: "POST",
          body: JSON.stringify({ email: email.trim(), login: login.trim(), password })
        });
        go("/login?registered=1");
      }
    } catch (error) {
      setMessage(error.message || "Не удалось выполнить запрос.");
    } finally {
      setBusy(false);
    }
  }

  async function logout() {
    try { await request(`${API}/auth/logout`, { method: "POST" }); }
    catch (error) { if (error.status !== 401) setMessage(error.message); }
    sessionStorage.removeItem("currentUser");
    go("/login");
  }

  function selectView(nextView, folderId = null) {
    setView(nextView);
    setSelectedFolderId(folderId);
    setSelectedNoteId(null);
    setIsNewNote(false);
    setTitle(""); setContent(""); setNoteFolderId(null);
  }

  function openNote(note) {
    setSelectedNoteId(note.id);
    setIsNewNote(false);
    setTitle(note.title || "");
    setContent(note.content || "");
    setNoteType(note.noteType || "personal");
    setNoteFolderId(note.folderId || null);
  }

  function newNote() {
    setSelectedNoteId(null);
    setIsNewNote(true);
    setTitle("");
    setContent("");
    setNoteType("personal");
    setNoteFolderId(view === "folder" ? selectedFolderId : null);
  }

  async function refreshData() {
    if (user?.id) {
      try { await loadNotesData(user.id); setMessage(""); }
      catch (error) { setMessage(error.message); }
    }
  }

  async function saveNote() {
    if (!title.trim()) { setMessage("Введите название заметки."); return; }
    setBusy(true);
    try {
      const current = notes.find(item => item.id === selectedNoteId);
      const body = {
        title: title.trim(), content, folderId: noteFolderId || null,
        isFavorite: current?.isFavorite || false,
        isArchive: current?.isArchive || false, noteType
      };
      if (isNewNote) {
        const created = await request(`${API}/notes`, {
          method: "POST",
          body: JSON.stringify({ ...body, ownerId: user.id })
        });
        await refreshData();
        if (created?.id) setSelectedNoteId(created.id);
        setIsNewNote(false);
      } else {
        await request(`${API}/notes/${selectedNoteId}`, {
          method: "PUT", body: JSON.stringify(body)
        });
        await refreshData();
      }
      setMessage("Заметка сохранена.");
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }

  async function createFolder(event) {
    event.preventDefault();
    if (!folderTitle.trim()) return;
    setBusy(true);
    try {
      await request(`${API}/folders`, {
        method: "POST",
        body: JSON.stringify({
          title: folderTitle.trim(), ownerId: user.id,
          parentFolderId: view === "folder" ? selectedFolderId : null
        })
      });
      setFolderTitle("");
      setShowFolderDialog(false);
      await refreshData();
    } catch (error) { setMessage(error.message); }
    finally { setBusy(false); }
  }

  async function deleteFolder() {
    const folder = folders.find(item => item.id === selectedFolderId);
    if (!folder || !window.confirm(`Удалить папку «${folder.title}» и её содержимое?`)) return;
    try {
      await request(`${API}/folders/${folder.id}`, { method: "DELETE" });
      selectView("all");
      await refreshData();
    } catch (error) { setMessage(error.message); }
  }

  async function noteAction(action) {
    if (!selectedNoteId) return;
    try {
      await request(`${API}/notes/${selectedNoteId}/${action}`, { method: "POST" });
      if (action === "archive" || action === "restore") {
        setSelectedNoteId(null); setIsNewNote(false);
      }
      await refreshData();
      const updated = notes.find(item => item.id === selectedNoteId);
      if (action === "favorite" && updated) openNote({ ...updated, isFavorite: !updated.isFavorite });
    } catch (error) { setMessage(error.message); }
  }

  async function deleteNote() {
    if (!selectedNoteId || !window.confirm("Удалить эту заметку?")) return;
    try {
      await request(`${API}/notes/${selectedNoteId}`, { method: "DELETE" });
      setSelectedNoteId(null); setIsNewNote(false);
      await refreshData();
    } catch (error) { setMessage(error.message); }
  }

  async function createPayment(plan) {
    setBusy(true); setPaymentMessage("Создаём платёж...");
    try {
      const result = await request(`${API}/billing/create`, {
        method: "POST", body: JSON.stringify({ plan })
      });
      if (!result?.confirmationUrl) throw new Error("ЮKassa не вернула ссылку для оплаты.");
      window.location.assign(result.confirmationUrl);
    } catch (error) {
      if (error.status === 401) go("/login");
      else setPaymentMessage(error.message);
    } finally { setBusy(false); }
  }

  const visibleNotes = notes.filter(note => {
    if (view === "archive") return note.isArchive;
    if (view === "favorite") return note.isFavorite && !note.isArchive;
    if (view === "folder") return note.folderId === selectedFolderId && !note.isArchive;
    return !note.isArchive;
  }).sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  if (page === "login" || page === "register") {
    return (
      <AuthPage
        page={page} login={login} setLogin={setLogin}
        email={email} setEmail={setEmail}
        password={password} setPassword={setPassword}
        message={message} busy={busy} onSubmit={submitAuth}
      />
    );
  }

  if (page === "payment") {
    return (
      <PaymentPage
        access={access} paymentMessage={paymentMessage} busy={busy}
        loadAccess={loadAccess} createPayment={createPayment}
      />
    );
  }

  const selectedFolder = folders.find(item => item.id === selectedFolderId);
  const pageTitle = view === "favorite" ? "Избранное"
    : view === "archive" ? "Архив"
    : view === "folder" ? selectedFolder?.title || "Папка"
    : "Все заметки";
  const currentNote = notes.find(item => item.id === selectedNoteId);

  function openFolderDialog() {
    setFolderTitle("");
    setShowFolderDialog(true);
  }

  return (
    <div className="app-shell">
      <Sidebar
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        newNote={newNote}
        openFolderDialog={openFolderDialog}
        view={view}
        selectView={selectView}
        folderTree={<FolderTree folders={folders} view={view} selectedFolderId={selectedFolderId} selectView={selectView} />}
        showAccount={() => setShowAccount(true)}
        user={user}
      />

      <main className="main-area">
        <header className="topbar">
          <div>
            <h1>{pageTitle}</h1>
            <p>{view === "archive" ? "Заметки, которые вы убрали в архив"
              : view === "favorite" ? "Быстрый доступ к важному"
              : "Ваше личное пространство"}</p>
          </div>
          <div className="top-actions">
            <button className="secondary" onClick={refreshData}>Обновить</button>
            <button className="secondary" onClick={() => go("/payment")}>AI-доступ</button>
            <button className="ghost" onClick={logout}>Выйти</button>
          </div>
        </header>

        <Notice onClose={() => setMessage("")}>{message}</Notice>

        <div className="workspace">
          <NotesList
            notes={visibleNotes}
            selectedNoteId={selectedNoteId}
            openNote={openNote}
            newNote={newNote}
          />
          <NoteEditor
            selectedNoteId={selectedNoteId}
            isNewNote={isNewNote}
            currentNote={currentNote}
            busy={busy}
            noteAction={noteAction}
            deleteNote={deleteNote}
            saveNote={saveNote}
            title={title}
            setTitle={setTitle}
            noteType={noteType}
            setNoteType={setNoteType}
            noteFolderId={noteFolderId}
            setNoteFolderId={setNoteFolderId}
            folders={folders}
            content={content}
            setContent={setContent}
            newNote={newNote}
          />
        </div>
      </main>

      <FolderDialog
        open={showFolderDialog}
        onClose={() => setShowFolderDialog(false)}
        onSubmit={createFolder}
        title={folderTitle}
        setTitle={setFolderTitle}
        busy={busy}
      />

      <AccountDialog
        open={showAccount}
        onClose={() => setShowAccount(false)}
        user={user}
        goToPayments={() => go("/payment")}
        logout={logout}
      />

      {view === "folder" && (
        <button className="floating-delete" title="Удалить папку" onClick={deleteFolder}>
          Удалить папку
        </button>
      )}
    </div>
  );
}

export default App;
