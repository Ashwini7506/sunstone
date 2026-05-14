'use client';

/**
 * Client-side hook to fetch the current Supabase auth user.
 *
 * Returns a shape compatible with the legacy Kinde browser-client shape
 * (id / email / given_name / family_name) so existing components can be
 * migrated with minimal diff.
 */

import { useEffect, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export interface SupabaseUserLike {
  id: string;
  email: string | null | undefined;
  given_name: string | null;
  family_name: string | null;
}

export function useSupabaseUser() {
  const [user, setUser] = useState<SupabaseUserLike | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const supabase = createSupabaseBrowserClient();
    let active = true;

    (async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (!authUser) {
        setUser(null);
        setIsLoading(false);
        return;
      }

      const metadata = (authUser.user_metadata ?? {}) as Record<string, unknown>;
      const fullName =
        (typeof metadata.name === 'string' && metadata.name) ||
        (typeof metadata.full_name === 'string' && metadata.full_name) ||
        '';
      const [givenFromName, ...rest] = fullName.split(' ');

      setUser({
        id: authUser.id,
        email: authUser.email ?? null,
        given_name:
          (typeof metadata.given_name === 'string' && metadata.given_name) ||
          givenFromName ||
          null,
        family_name:
          (typeof metadata.family_name === 'string' && metadata.family_name) ||
          (rest.length ? rest.join(' ') : null),
      });
      setIsLoading(false);
    })();

    const { data: sub } = supabase.auth.onAuthStateChange(() => {
      // Re-fetch on auth changes.
      (async () => {
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();
        if (!active) return;
        if (!authUser) {
          setUser(null);
          return;
        }
        const metadata = (authUser.user_metadata ?? {}) as Record<string, unknown>;
        const fullName =
          (typeof metadata.name === 'string' && metadata.name) ||
          (typeof metadata.full_name === 'string' && metadata.full_name) ||
          '';
        const [givenFromName, ...rest] = fullName.split(' ');
        setUser({
          id: authUser.id,
          email: authUser.email ?? null,
          given_name:
            (typeof metadata.given_name === 'string' && metadata.given_name) ||
            givenFromName ||
            null,
          family_name:
            (typeof metadata.family_name === 'string' && metadata.family_name) ||
            (rest.length ? rest.join(' ') : null),
        });
      })();
    });

    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return { user, isLoading };
}
