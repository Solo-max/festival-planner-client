export const SERVER_STORAGE_KEY = 'festivalPlannerServerUrl';

export function normalizeServerUrl(value) {
  const url = new URL(value.trim());
  if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Разрешены только адреса http:// или https://');
  return url.href.replace(/\/$/, '');
}

export async function apiRequest(serverUrl, path = '', options = {}) {
  const response = await fetch(`${serverUrl}/api/events${path}`, {
    ...options,
    headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...options.headers }
  });
  const data = response.status === 204 ? null : await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || `Ошибка сервера: ${response.status}`);
  return data;
}

export function validateEvent(event) {
  const required = ['title', 'location', 'date', 'startTime', 'endTime', 'category'];
  if (required.some((key) => !String(event[key] ?? '').trim())) return 'Заполните все обязательные поля.';
  if (event.startTime >= event.endTime) return 'Время окончания должно быть позже времени начала.';
  return '';
}