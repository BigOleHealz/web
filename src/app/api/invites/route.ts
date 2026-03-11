/**
 * POST /api/invites — send an SMS invite to a phone number
 *
 * Body: { event_id: string, recipient_phone: string }
 */
import { NextRequest } from "next/server";
import { requireAuth } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";
import { sendSms } from "@/lib/twilio";

const APP_BASE_URL =
  process.env.NEXTAUTH_URL ?? "http://localhost:3000";

export async function POST(req: NextRequest) {
  const { userId, error } = await requireAuth();
  if (error) return error;

  const body = await req.json().catch(() => null);
  if (!body?.event_id || !body?.recipient_phone) {
    return Response.json(
      { error: "event_id and recipient_phone are required" },
      { status: 400 }
    );
  }

  const event = await prisma.events.findUnique({
    where: { id: body.event_id },
    include: { venues: true },
  });
  if (!event) {
    return Response.json({ error: "Event not found" }, { status: 404 });
  }

  const sender = await prisma.users.findUnique({ where: { id: userId } });
  const senderName = sender?.name ?? "Someone";

  const inviteId = crypto.randomUUID();
  const deepLink = `${APP_BASE_URL}/invite/${inviteId}?ref=sms&from=${userId}`;

  const dateStr = event.start_at.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
  const smsBody = `${senderName} invited you to ${event.title} on ${dateStr}! ${deepLink}`;

  const { sid, simulated } = await sendSms(body.recipient_phone, smsBody);

  const invite = await prisma.invites.create({
    data: {
      id: inviteId,
      event_id: body.event_id,
      sender_id: userId,
      recipient_phone: body.recipient_phone,
      status: simulated ? "simulated" : "pending",
      twilio_sid: sid,
      deep_link: deepLink,
    },
  });

  return Response.json(
    {
      id: invite.id,
      event_id: invite.event_id,
      sender_id: invite.sender_id,
      recipient_phone: invite.recipient_phone,
      status: invite.status,
      deep_link: invite.deep_link,
      sent_at: invite.sent_at,
    },
    { status: 201 }
  );
}
