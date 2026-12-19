# Notes Web (React + Vite)

Веб-клиент Notes переведён на React + Vite.

## Ограничение по React

В React-компонентах разрешены только два React Hook:
- `useState` — состояние интерфейса и формы;
- `useEffect` — загрузка данных и побочные эффекты.

Не используются React Router, Redux, Context API, сторонние state managers, `useMemo`, `useCallback`, `useRef` и другие React Hooks. Навигация между основными страницами сделана обычными URL, а API вызывается через `fetch`.

## Запуск разработки

Из папки `ClientApp`:

```bash
npm install
npm run dev
```

Vite проксирует `/api` на локальный `Notes.Api` (`https://localhost:7080`). Если API запущен на другом порту, поменяйте `server.proxy` в `vite.config.js`.

## Сборка для ASP.NET Core

```bash
npm run build
```

Vite складывает собранные файлы непосредственно в `Notes.Api/wwwroot`. После этого запустите `Notes.Api`:

```bash
dotnet run --project ../Notes.Api.csproj
```

При разработке API обслуживает собранный SPA из `wwwroot`; для разработки интерфейса используйте Vite dev server.

## Страницы

- `/login` — вход;
- `/register` — регистрация;
- `/` — заметки;
- `/payment` — тарифы и статус доступа.

Старые адреса `/login.html`, `/register.html`, `/payment.html` оставлены как совместимые перенаправления.
