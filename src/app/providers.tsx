"use client";

/**
 * Client-side providers wrapper.
 *
 * - Wraps the app in NextAuth `SessionProvider` so `useSession()` works
 *   in any client component.
 * - Boots the MSW browser worker in development when NEXT_PUBLIC_API_MOCKING=true.
 */
import { useEffect, useState } from "react";
import { SessionProvider } from "next-auth/react";
import type { Session } from "next-auth";

async function startMockServiceWorker() {
  const { worker } = await import("@/mocks/browser");
  await worker.start({
    onUnhandledRequest: "bypass",
  });
}

interface ProvidersProps {
  children: React.ReactNode;
  /** Server-side session passed down from the root layout. */
  session?: Session | null;
}

export function Providers({ children, session }: ProvidersProps) {
  const [mswReady, setMswReady] = useState(
    process.env.NEXT_PUBLIC_API_MOCKING !== "true"
  );

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_API_MOCKING !== "true") return;
    startMockServiceWorker().then(() => setMswReady(true));
  }, []);

  if (!mswReady) return null;

  return (
    <SessionProvider session={session}>
      {children}
    </SessionProvider>
  );
}
