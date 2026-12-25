// app/providers.tsx
'use client';

import { usePathname } from 'next/navigation';
import posthog from 'posthog-js';
import { PostHogProvider as PHProvider } from 'posthog-js/react';
import { useEffect } from 'react';
import SuspendedPostHogPageView from './components/PosthogPageview';
import { isPrivatePath } from './helpers/private-paths';

const POSTHOG_API_KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY;
const POSTHOG_API_HOST = process.env.NEXT_PUBLIC_POSTHOG_API_HOST;

// Request link slugs, single-use tokens and customer details must not reach analytics
const redactSecrets = (properties?: Record<string, unknown>) => {
  Object.entries(properties ?? {}).forEach(([key, value]) => {
    if (typeof value === 'string') {
      properties![key] = value
        .replace(/([?&](?:token|email|subscription_id)=)[^&#]*/g, '$1redacted')
        .replace(/(\/request\/)[^/?#]+/g, '$1redacted');
    }
  });
};

export function PostHogProvider({ children }: { children: React.ReactNode }) {
  const isPrivate = isPrivatePath(usePathname());

  useEffect(() => {
    // Not even loaded on the private pages: no events, no session recording
    if (isPrivate) {
      if (posthog.__loaded) posthog.stopSessionRecording();
      return;
    }
    if (posthog.__loaded) {
      posthog.startSessionRecording();
      return;
    }
    if (process.env.NEXT_PUBLIC_NODE_ENV === 'production') {
      posthog.init(POSTHOG_API_KEY!, {
        api_host: POSTHOG_API_HOST,
        capture_pageview: false,
        before_send: (event) => {
          if (isPrivatePath(window.location.pathname)) return null;
          redactSecrets(event?.properties);
          redactSecrets(event?.$set);
          redactSecrets(event?.$set_once);
          return event;
        },
      });
    }
  }, [isPrivate]);

  return (
    <PHProvider client={posthog}>
      <SuspendedPostHogPageView />
      {children}
    </PHProvider>
  );
}
