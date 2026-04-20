export type AuthUser = {
  _id: string;
  username: string;
  email: string;
  role: string;
  createdAt?: string;
  profilePicture?: string;
};

const ACCESS_TOKEN_KEY = "rf_access_token";
const REFRESH_TOKEN_KEY = "rf_refresh_token";
const USER_KEY = "rf_user";

export const saveSession = (payload: {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, payload.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, payload.refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(payload.user));
};

export const clearSession = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
};

export const getAccessToken = (): string => {
  const token =
    localStorage.getItem("rf_access_token") ||
    localStorage.getItem("accessToken");

  if (!token) {
    return "";
  }

  return token;
};
export const getRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY) || "";
export const getCurrentUser = (): AuthUser | null => {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch (_err) {
    return null;
  }
};

export const isAuthenticated = () => Boolean(getAccessToken() && getCurrentUser());
