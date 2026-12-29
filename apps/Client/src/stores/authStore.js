import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  business: null,
  branches: [],
  accessToken: localStorage.getItem('gs_access_token') || null,
  refreshToken: localStorage.getItem('gs_refresh_token') || null,

  setSession: ({ user, business, branches, accessToken, refreshToken }) => {
    if (accessToken) localStorage.setItem('gs_access_token', accessToken);
    if (refreshToken) localStorage.setItem('gs_refresh_token', refreshToken);
    set({
      user,
      business: business || null,
      branches: branches || [],
      accessToken: accessToken ?? localStorage.getItem('gs_access_token'),
      refreshToken: refreshToken ?? localStorage.getItem('gs_refresh_token'),
    });
  },

  setUserContext: ({ user, business, branches }) => {
    set({
      user: user || null,
      business: business || null,
      branches: branches || [],
    });
  },

  setTokens: (accessToken, refreshToken) => {
    if (accessToken) localStorage.setItem('gs_access_token', accessToken);
    if (refreshToken) localStorage.setItem('gs_refresh_token', refreshToken);
    set({ accessToken, refreshToken });
  },

  clearSession: () => {
    localStorage.removeItem('gs_access_token');
    localStorage.removeItem('gs_refresh_token');
    set({ user: null, business: null, branches: [], accessToken: null, refreshToken: null });
  },
}));
