import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import authService, {
  LoginRequest,
  ImpersonateRequest,
  ResetPasswordRequest,
  ResetPasswordConfirmRequest,
  EmailVerifyRequest,
  EmailVerifyConfirmRequest,
  ProfileResponse
} from '../services/auth.service';
import { UserPayload } from '../utils/cookies';

// Query keys
export const authKeys = {
  all: ['auth'] as const,
  profile: () => [...authKeys.all, 'profile'] as const,
  health: () => [...authKeys.all, 'health'] as const,
};

// Hook for getting user profile via API (validates httpOnly cookie)
export const useProfile = () => {
  const { data, isLoading, error } = useQuery<ProfileResponse>({
    queryKey: authKeys.profile(),
    queryFn: () => authService.getProfile(),
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const user: UserPayload | null = data ? {
    id: data.id,
    name: data.name,
    mail: data.email,
    role: data.role,
  } : null;

  return {
    data: user,
    isLoading,
    error: error?.response?.status === 401 ? null : error,
  };
};

// Hook for login mutation
export const useLogin = () => {
  return useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: () => {
      // Reload current page to reset all auth state
      window.location.reload();
    },
    onError: (error: any) => {
      console.error('Login failed:', error);
    },
  });
};

// Hook for login mutation with redirect
export const useLoginWithRedirect = (redirectUrl?: string) => {
  return useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),
    onSuccess: () => {
      if (redirectUrl && redirectUrl !== '/login') {
        // Redirect to the original page
        window.location.href = redirectUrl;
      } else {
        // Default redirect to homepage
        window.location.href = '/';
      }
    },
    onError: (error: any) => {
      console.error('Login failed:', error);
    },
  });
};

// Hook for impersonate mutation
export const useImpersonate = () => {
  return useMutation({
    mutationFn: (data: ImpersonateRequest) => authService.impersonate(data),
    onSuccess: () => {
      // Reload current page to reset all auth state
      window.location.reload();
    },
    onError: (error: any) => {
      console.error('Impersonate failed:', error);
    },
  });
};

// Hook for logout mutation
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      console.log('Logout mutation started');
      const result = await authService.logout();
      console.log('Logout mutation completed', result);
      return result;
    },
    onSuccess: async () => {
      console.log('Logout success - invalidating queries and reloading');
      // Invalidate all auth queries to clear cached profile
      await queryClient.invalidateQueries({ queryKey: authKeys.all });
      // Small delay to ensure queries are invalidated
      await new Promise(resolve => setTimeout(resolve, 100));
      // Reload current page to reset all auth state
      window.location.reload();
    },
    onError: (error: any) => {
      console.error('Logout failed:', error);
    },
  });
};

// // Hook for password reset request
// export const useResetPasswordRequest = () => {
//   return useMutation({
//     mutationFn: (data: ResetPasswordRequest) => authService.resetPasswordRequest(data),
//     onError: (error: any) => {
//       console.error('Password reset request failed:', error);
//     },
//   });
// };

// Hook for health check
export const useAuthHealth = () => {
  return useQuery({
    queryKey: authKeys.health(),
    queryFn: authService.healthCheck,
    retry: 3,
    staleTime: 1000 * 60 * 2, // 2 minutes
  });
};

// Hook for email verification request mutation
export const useEmailVerificationRequest = () => {
  return useMutation({
    mutationFn: (data: EmailVerifyRequest) => authService.requestEmailVerification(data),
    onError: (error: any) => {
      console.error('Email verification request failed:', error);
    },
  });
};

// Hook for email verification confirmation mutation
export const useEmailVerificationConfirm = () => {
  return useMutation({
    mutationFn: (data: EmailVerifyConfirmRequest) => authService.confirmEmailVerification(data),
    onError: (error: any) => {
      console.error('Email verification confirmation failed:', error);
    },
  });
};

// Hook for password reset request mutation
export const useResetPasswordRequest = () => {
  return useMutation({
    mutationFn: (data: ResetPasswordRequest) => authService.resetPasswordRequest(data),
    onError: (error: any) => {
      console.error('Password reset request failed:', error);
    },
  });
};

// Hook for password reset confirmation mutation
export const useResetPasswordConfirm = () => {
  return useMutation({
    mutationFn: (data: ResetPasswordConfirmRequest) => authService.resetPasswordConfirm(data),
    onError: (error: any) => {
      console.error('Password reset confirmation failed:', error);
    },
  });
};

// Custom hook to check if user is authenticated
export const useIsAuthenticated = () => {
  const { data: profile, isLoading } = useProfile();

  return {
    isAuthenticated: !!profile,
    isLoading,
    user: profile,
  };
};

// Hook to get current user info (uses cached profile query)
export const useCurrentUser = (): UserPayload | null => {
  const { data } = useProfile();
  return data;
};
