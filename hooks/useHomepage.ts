import { useQuery, UseQueryOptions } from '@tanstack/react-query';
import homepageService, { HomepageResponse } from '../services/homepage.service';

export const HOMEPAGE_QUERY_KEYS = {
  all: ['homepage'] as const,
  data: () => [...HOMEPAGE_QUERY_KEYS.all, 'data'] as const,
};

export const useHomepage = (
  options?: UseQueryOptions<HomepageResponse, Error>
) => {
  return useQuery({
    queryKey: HOMEPAGE_QUERY_KEYS.data(),
    queryFn: () => homepageService.getHomepageData(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    ...options,
  });
};
