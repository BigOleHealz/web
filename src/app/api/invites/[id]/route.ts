/**
 * GET /api/invites/[id] — deep-link landing: return the invite + event details
 *
 * Public endpoint — no auth required. Used by the /invite/[id] page.
 */
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const invite = await prisma.invites.findUnique({
    where: { id },
    include: {
      events: {
        include: { venues: true },
      },
    },
  });

  if (!invite) {
    return Response.json({ error: "Invite not found" }, { status: 404 });
  }

  const { events: event } = invite;

  return Response.json({
    id: invite.id,
    status: invite.status,
    deep_link: invite.deep_link,
    event: {
      id: event.id,
      title: event.title,
      start_at: event.start_at,
      image_url: event.image_url,
      venue: event.venues
        ? {
            id: event.venues.id,
            name: event.venues.name,
            address: event.venues.address,
          }
        : null,
    },
  });
}
