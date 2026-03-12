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
  const [mswReady, setMswReady] = useState(false);

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_API_MOCKING !== "true") {
      setMswReady(true);
      return;
    }
    startMockServiceWorker().then(() => setMswReady(true));
  }, []);

  return (
    <SessionProvider session={session}>
      {/* Delay rendering children until MSW is ready (dev only).
          Using visibility instead of null avoids a server/client HTML mismatch
          that triggers React hydration error #418. */}
      <div style={mswReady ? undefined : { visibility: "hidden" }}>
        {children}
      </div>
    </SessionProvider>
  );
}
