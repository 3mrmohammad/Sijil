const base = import.meta.env.VITE_API_URL || (import.meta.env.PROD ? '/api' : 'http://localhost:4001/api');
export async function request(path, options = {}) {
  const csrf = document.cookie.split(';').map((item) => item.trim()).find((item) => item.startsWith('life_csrf='))?.slice('life_csrf='.length) || '';
  let response;
  try {
    response = await fetch(`${base}${path}`, { ...options, signal: options.signal || AbortSignal.timeout(12000), credentials: 'include', headers: { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(['POST', 'PUT', 'PATCH', 'DELETE'].includes(options.method) && csrf ? { 'X-CSRF-Token': decodeURIComponent(csrf) } : {}), ...options.headers } });
  } catch (error) {
    if (error.name === 'TimeoutError' || error.name === 'AbortError') throw new Error('The server did not respond. Check that the Sijil API is running, then try again.');
    throw error;
  }
  if (!response.ok) {
    let message = 'Request failed.';
    let payload = {};
    try { payload = await response.json(); message = payload.error || message; } catch { /* empty response */ }
    const error = new Error(message);
    error.status = response.status;
    error.verificationUrl = payload.verificationUrl || '';
    throw error;
  }
  return response.status === 204 ? null : response.json();
}
export const json = (method, body) => ({ method, body: JSON.stringify(body) });
export function query(values) {
  return new URLSearchParams(Object.entries(values).filter(([, v]) => v !== '' && v !== null && v !== undefined)).toString();
}
