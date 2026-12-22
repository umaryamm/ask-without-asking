import { createContext, useContext, type ReactNode } from 'react';
import { api, type ApiError } from './api';
import type { Course, HelpCategory, ServerConfig } from './types';
import { useAsync } from './useAsync';

interface ReferenceData {
  categories: HelpCategory[];
  courses: Course[];
  config: ServerConfig | undefined;
  loading: boolean;
  error: ApiError | undefined;
  retry: () => void;
  categoryBySlug: (slug: string | undefined) => HelpCategory | undefined;
}

const Ctx = createContext<ReferenceData | null>(null);

/** Categories, courses and server config are loaded once and shared by every page. */
export function ReferenceDataProvider({ children }: { children: ReactNode }) {
  const state = useAsync(
    async (signal) => {
      const [categories, courses, config] = await Promise.all([
        api.categories(signal),
        api.courses(signal),
        api.config(signal).catch(() => undefined),
      ]);
      return { categories, courses, config };
    },
    [],
  );
  const categories = state.data?.categories ?? [];
  const value: ReferenceData = {
    categories,
    courses: state.data?.courses ?? [],
    config: state.data?.config,
    loading: state.loading,
    error: state.error,
    retry: state.retry,
    categoryBySlug: (slug) => categories.find((c) => c.slug === slug),
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useReferenceData() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useReferenceData must be used inside <ReferenceDataProvider>');
  return ctx;
}
