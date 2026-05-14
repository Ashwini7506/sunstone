'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { initMixpanel, trackEvent } from '@/lib/mixpanelClient';

interface MixpanelProviderProps {
  children: React.ReactNode;
}

export default function MixpanelProvider({ children }: MixpanelProviderProps) {
  const pathname = usePathname();

  useEffect(() => {
    // Init Mixpanel after first paint (lazy-loaded module — see mixpanelClient).
    initMixpanel();
  }, []);

  useEffect(() => {
    // Track navigation. trackEvent queues until the SDK loads, then flushes.
    trackEvent('Page View', {
      page: pathname,
      title: typeof document !== 'undefined' ? document.title : '',
    });
  }, [pathname]);

  return <>{children}</>;
}
