import '@testing-library/jest-dom/vitest';
import { mockAxiosInstance } from 'test/mocks/api';

// Mock axios — all services use axios.create() or createAuthenticatedAxios()
// Both resolve to our shared mock instance so real service code runs
vi.mock('axios', () => ({
  default: {
    create: () => mockAxiosInstance,
    isAxiosError: () => false,
  },
  create: () => mockAxiosInstance,
}));

// Mock our authenticated axios wrapper to return the same mock instance
vi.mock('utils/api', () => ({
  createAuthenticatedAxios: () => mockAxiosInstance,
  getApiInstance: () => mockAxiosInstance,
  default: () => mockAxiosInstance,
}));

// Mock cookies — no real token in tests
vi.mock('utils/cookies', () => ({
  getToken: () => null,
  setToken: vi.fn(),
  removeToken: vi.fn(),
}));

// Mock next/font — returns dummy className
vi.mock('next/font/google', () => ({
  Open_Sans: () => ({ className: 'mock-font' }),
}));

vi.mock('next/font/local', () => ({
  default: () => ({ className: 'mock-font-local' }),
}));

// Mock next/router
vi.mock('next/router', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    route: '/',
    pathname: '/',
    query: {},
    asPath: '/',
    events: { on: vi.fn(), off: vi.fn(), emit: vi.fn() },
  }),
}));

// Mock next-auth/react
vi.mock('next-auth/react', () => ({
  useSession: () => ({ data: null, status: 'unauthenticated' }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));

// Mock next-auth/jwt
vi.mock('next-auth/jwt', () => ({
  getToken: vi.fn(),
}));

// Mock next/link — renders a plain <a>
vi.mock('next/link', () => ({
  default: ({ children, href, passHref, ...props }: any) => {
    const React = require('react');
    return React.createElement('a', { href, ...props }, children);
  },
}));

// Mock FlagIcon — renders a testid span instead of loading SVGs
vi.mock('components/FlagIcon', () => ({
  FlagIcon: ({ code }: { code: string }) => {
    const React = require('react');
    return React.createElement('span', { 'data-testid': `flag-${code}` });
  },
}));
