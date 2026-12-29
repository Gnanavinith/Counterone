import { getTokens, saveTokens, clearTokens } from './secureStore.js';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export async function apiRequest(path, { method = 'GET', body, deviceId = 'mobile-pos' } = {}) {
  const { accessToken, refreshToken } = await getTokens();

  const headers = {
    'Content-Type': 'application/json',
    'X-Device-Id': deviceId,
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && refreshToken) {
    const refreshRes = await fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (refreshRes.ok) {
      const refreshData = await refreshRes.json();
      await saveTokens(refreshData.data);
      headers.Authorization = `Bearer ${refreshData.data.accessToken}`;
      res = await fetch(`${BASE_URL}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
    } else {
      await clearTokens();
    }
  }

  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.message || 'API request failed');
  }
  return json;
}
