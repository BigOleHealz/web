/**
 * GET /api/users/me/saved — events the current user has saved
 */
import { requireAuth } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const { userId, error } = await requireAuth();
  if (error) return error;

  const saves = await prisma.user_events.findMany({
    where: { user_id: userId, action: "save" },
    include: {
      events: {
        select: {
          id: true,
          title: true,
          start_at: true,
          image_url: true,
          canonical_id: true,
        },
      },
    },
    orderBy: { events: { start_at: "asc" } },
  });

  type EventRow = (typeof saves)[number]["events"];

  const events: EventRow[] = saves
    .map((s) => s.events)
    .filter((e): e is EventRow => e.canonical_id === null);

  return Response.json(
    events.map((e) => ({
      id: e.id,
      title: e.title,
      start_at: e.start_at,
      image_url: e.image_url,
    }))
  );
}
