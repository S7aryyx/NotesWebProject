export const API = "/api";

export async function request(url, options = {}) {
  const response = await fetch(url, {
    credentials: "same-origin",
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers || {})
    }
  });

  const raw = await response.text();
  let data = null;
  if (raw) {
    try { data = JSON.parse(raw); } catch { data = raw; }
  }

  if (!response.ok) {
    const message = typeof data === "string"
      ? data
      : data?.message || data?.title || `Ошибка ${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return data;
}

export function go(path) {
  window.location.href = path;
}

export function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString("ru-RU");
}

export function noteTypeName(type) {
  return ({
    personal: "Личное",
    work: "Работа",
    study: "Учёба",
    project: "Проект",
    other: "Другое"
  })[type] || "Без типа";
}
