const memoryFallback = new Map();

async function getStore() {
  try {
    return await import('expo-secure-store');
  } catch {
    return null;
  }
}

export async function saveTokens({ accessToken, refreshToken }) {
  const store = await getStore();
  if (store?.setItemAsync) {
    if (accessToken) await store.setItemAsync('gs_access_token', accessToken);
    if (refreshToken) await store.setItemAsync('gs_refresh_token', refreshToken);
    return;
  }
  if (accessToken) memoryFallback.set('gs_access_token', accessToken);
  if (refreshToken) memoryFallback.set('gs_refresh_token', refreshToken);
}

export async function getTokens() {
  const store = await getStore();
  if (store?.getItemAsync) {
    const accessToken = await store.getItemAsync('gs_access_token');
    const refreshToken = await store.getItemAsync('gs_refresh_token');
    return { accessToken, refreshToken };
  }
  return {
    accessToken: memoryFallback.get('gs_access_token') || null,
    refreshToken: memoryFallback.get('gs_refresh_token') || null,
  };
}

export async function clearTokens() {
  const store = await getStore();
  if (store?.deleteItemAsync) {
    await store.deleteItemAsync('gs_access_token');
    await store.deleteItemAsync('gs_refresh_token');
    return;
  }
  memoryFallback.clear();
}
