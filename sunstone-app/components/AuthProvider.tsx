"use client";

/**
 * Supabase doesn't need a provider for SSR auth — the server client reads
 * cookies directly. This component remains a no-op for backward compat with
 * existing imports.
 */
export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  return <>{children}</>;
};
