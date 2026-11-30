import axios from 'axios';
import { getToken, setToken, removeToken } from '../utils/cookies';

// Create axios instance for NestJS backend
const authApi = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4002/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to attach Authorization header
authApi.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor to handle 401 errors
authApi.interceptors.response.use(
  (response) => response,
  (error) => {
    // Log 401 errors but don't automatically remove token
    if (error.response?.status === 401) {
      console.warn('401 Unauthorized on auth API:', error.config?.url);
    }
    return Promise.reject(error);
  }
);

export interface LoginRequest {
  mail: string;
  pwd: string;
  rememberMe?: boolean;
}

export interface ImpersonateRequest {
  email: string;
}

export interface LoginResponse {
  token: string;
  name: string;
  email: string;
  id: string;
  role: number;
  tournaments: number[];
}

export interface ResetPasswordRequest {
  mail: string;
}

export interface ResetPasswordResponse {
  success: boolean;
  message: string;
}

export interface ResetPasswordConfirmRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordConfirmResponse {
  success: boolean;
  message: string;
}

export interface EmailVerifyRequest {
  email: string;
}

export interface EmailVerifyConfirmRequest {
  token: string;
}

export interface EmailVerifyResponse {
  success: boolean;
  message: string;
}

export interface ProfileResponse {
  id: string;
  email: string;
  name: string;
  role: number;
}

export const authService = {
  // Login user
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await authApi.post('/auth/login', credentials);
    const data = response.data;

    // Save token to localStorage
    if (data.token) {
      setToken(data.token);
    }

    return data;
  },

  // Impersonate user (superadmin only)
  impersonate: async (data: ImpersonateRequest): Promise<LoginResponse> => {
    const response = await authApi.post('/auth/impersonate', data);
    const responseData = response.data;
    // Save token to localStorage
    if (responseData.token) {
      setToken(responseData.token);
    }

    return responseData;
  },

  // Logout user
  logout: async (): Promise<{ success: boolean }> => {
    // Call backend to invalidate session and clear httpOnly cookie
    try {
      const response = await authApi.post('/auth/logout');
      console.log('Backend logout response:', response.data);
    } catch (error: any) {
      console.error('Backend logout failed:', error);
      console.error('Error response:', error.response?.data);
      console.error('Error status:', error.response?.status);
    }
    
    // Remove token from localStorage
    removeToken();

    return { success: true };
  },

  // Get current user profile
  getProfile: async (): Promise<ProfileResponse> => {
    const response = await authApi.get('/auth/profile');
    return response.data;
  },

  // Request password reset
  resetPasswordRequest: async (data: ResetPasswordRequest): Promise<ResetPasswordResponse> => {
    const response = await authApi.post('/auth/reset-password-request', data);
    return response.data;
  },

  // Confirm password reset (set new password)
  resetPasswordConfirm: async (data: ResetPasswordConfirmRequest): Promise<ResetPasswordConfirmResponse> => {
    const response = await authApi.post('/auth/reset-password', data);
    return response.data;
  },

  // Request email verification
  requestEmailVerification: async (data: EmailVerifyRequest): Promise<EmailVerifyResponse> => {
    const response = await authApi.post('/auth/email-verify', data);
    return response.data;
  },

  // Confirm email verification
  confirmEmailVerification: async (data: EmailVerifyConfirmRequest): Promise<EmailVerifyResponse> => {
    const response = await authApi.post('/auth/email-verify/confirm', data);
    return response.data;
  },

  // Health check
  healthCheck: async (): Promise<{ status: string }> => {
    const response = await authApi.get('/auth/health');
    return response.data;
  },
};

export default authService;
