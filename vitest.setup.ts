import '@testing-library/jest-dom/vitest';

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
