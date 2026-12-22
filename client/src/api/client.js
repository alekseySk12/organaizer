const API = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

export async function api(path, { method = 'GET', body } = {}) {
  const token = sessionStorage.getItem('token');
  let res;
  try {
    res = await fetch(`${API}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` })
      },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw { message: 'Нет связи с сервером. Проверьте подключение и повторите попытку.' };
  }
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    if (res.status === 401 && token) window.dispatchEvent(new Event('auth:logout'));
    throw data.error || { message: 'Неизвестная ошибка' };
  }
  return data;
}

// Ошибки валидации сервера -> { поле: сообщение }
export function fieldErrors(err) {
  const out = {};
  for (const d of err?.details || []) if (!out[d.field]) out[d.field] = d.message;
  return out;
}

// Убирает пустые значения, чтобы не отправлять ?status=&search=
export function toQuery(params) {
  const clean = Object.entries(params).filter(([, v]) => v !== '' && v !== null && v !== undefined);
  return new URLSearchParams(clean).toString();
}
