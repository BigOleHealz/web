/**
 * Shared helper for authenticating Next.js API route handlers.
 *
 * Usage:
 *   const { userId, error } = await requireAuth();
 *   if (error) return error;
 *   // userId is guaranteed to be a string here
 */
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function requireAuth(): Promise<
  | { userId: string; error: null }
  | { userId: null; error: Response }
> {
  const session = await getServerSession(authOptions);
  if (!session?.userId) {
    return {
      userId: null,
      error: Response.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { userId: session.userId, error: null };
}
