export default function AuthPage({
  page, login, setLogin, email, setEmail, password, setPassword,
  message, busy, onSubmit
}) {
  const isLogin = page === "login";

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={onSubmit}>
        <div className="brand-mark">N</div>
        <p className="eyebrow">PERSONAL WORKSPACE</p>
        <h1>{isLogin ? "С возвращением" : "Создать аккаунт"}</h1>
        <p className="muted">
          {isLogin
            ? "Войдите, чтобы продолжить работу с заметками."
            : "Зарегистрируйтесь, чтобы создать своё пространство."}
        </p>

        {!isLogin && (
          <label>
            Email
            <input type="email" value={email}
              onChange={event => setEmail(event.target.value)} required />
          </label>
        )}

        <label>
          Логин
          <input value={login} onChange={event => setLogin(event.target.value)}
            autoComplete="username" required />
        </label>

        <label>
          Пароль
          <input type="password" value={password}
            onChange={event => setPassword(event.target.value)}
            autoComplete={isLogin ? "current-password" : "new-password"}
            required />
        </label>

        {message && <div className="notice error">{message}</div>}

        <button className="primary full" disabled={busy}>
          {busy ? "Подождите..." : isLogin ? "Войти" : "Зарегистрироваться"}
        </button>

        <p className="auth-switch">
          {isLogin ? "Нет аккаунта?" : "Уже зарегистрированы?"}{" "}
          <a href={isLogin ? "/register" : "/login"}>
            {isLogin ? "Регистрация" : "Войти"}
          </a>
        </p>
      </form>
    </main>
  );
}
