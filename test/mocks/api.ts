import { vi } from 'vitest';

const defaultResponse = { data: [], status: 200, statusText: 'OK', headers: {}, config: {} };

function createMockAxiosInstance() {
  return {
    get: vi.fn().mockResolvedValue(defaultResponse),
    post: vi.fn().mockResolvedValue(defaultResponse),
    put: vi.fn().mockResolvedValue(defaultResponse),
    patch: vi.fn().mockResolvedValue(defaultResponse),
    delete: vi.fn().mockResolvedValue(defaultResponse),
    interceptors: {
      request: { use: vi.fn(), eject: vi.fn() },
      response: { use: vi.fn(), eject: vi.fn() },
    },
    defaults: {},
  };
}

export const mockAxiosInstance = createMockAxiosInstance();

export function mockApiResponse(data: any, status = 200) {
  return { data, status, statusText: 'OK', headers: {}, config: {} };
}

export function resetApiMocks() {
  for (const method of ['get', 'post', 'put', 'patch', 'delete'] as const) {
    mockAxiosInstance[method].mockReset();
    mockAxiosInstance[method].mockResolvedValue(defaultResponse);
  }
}
