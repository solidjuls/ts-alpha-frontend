// Token storage key
const TOKEN_KEY = 'auth_token';

// User payload type
export interface UserPayload {
  mail: string;
  role: number;
  id: string;
  name: string;
}

// Get token from localStorage (client-side only)
export const getToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
};

// Set token in localStorage (client-side only)
export const setToken = (token: string): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
};

// Remove token from localStorage (client-side only)
export const removeToken = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
};
