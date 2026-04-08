import { REFRESH_TOKEN_KEY, TOKEN_KEY, USER_KEY } from '../constants/authConstants';

export const getAccessToken = () => localStorage.getItem(TOKEN_KEY);

export const getRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY);

const decodeJwtPayload = (token) => {
  if (!token) {
    return null;
  }

  try {
    const base64 = token.split('.')[1];
    const normalized = base64.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

export const getStoredUser = () => {
  const rawUser = localStorage.getItem(USER_KEY);
  const accessToken = getAccessToken();
  const payload = decodeJwtPayload(accessToken);

  if (!rawUser) {
    if (!payload) {
      return null;
    }

    return {
      username: payload.sub || null,
      role: payload.role || null,
      id: payload.userId || null,
    };
  }

  try {
    const parsed = JSON.parse(rawUser);
    return {
      ...parsed,
      id: parsed?.id ?? payload?.userId ?? null,
    };
  } catch {
    localStorage.removeItem(USER_KEY);
    return null;
  }
};

export const setAuthSession = ({ accessToken, refreshToken, username, role }) => {
  const payload = decodeJwtPayload(accessToken);

  if (accessToken) {
    localStorage.setItem(TOKEN_KEY, accessToken);
  }

  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  }

  if (username) {
    localStorage.setItem(USER_KEY, JSON.stringify({
      username,
      role,
      id: payload?.userId ?? null,
    }));
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};
