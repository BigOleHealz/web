/**
 * Browser-side MSW worker — imported by the Next.js app in development mode.
 *
 * Usage in app/layout.tsx (or app/providers.tsx):
 *   if (process.env.NEXT_PUBLIC_API_MOCKING === "true") {
 *     const { worker } = await import("@/mocks/browser");
 *     await worker.start({ onUnhandledRequest: "bypass" });
 *   }
 */
import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

export const worker = setupWorker(...handlers);
