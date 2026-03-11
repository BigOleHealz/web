/**
 * POST /api/invites/status — Twilio delivery status webhook
 *
 * Twilio posts form-encoded: MessageSid, MessageStatus
 * In production, validate the X-Twilio-Signature header.
 */
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return Response.json({ error: "Invalid form data" }, { status: 400 });
  }

  const messageSid = formData.get("MessageSid") as string | null;
  const messageStatus = formData.get("MessageStatus") as string | null;

  if (!messageSid || !messageStatus) {
    return Response.json(
      { error: "MessageSid and MessageStatus required" },
      { status: 400 }
    );
  }

  const invite = await prisma.invites.findFirst({
    where: { twilio_sid: messageSid },
  });

  if (invite) {
    await prisma.invites.update({
      where: { id: invite.id },
      data: { status: messageStatus },
    });
    console.log(`[invites] ${invite.id} status → ${messageStatus}`);
  } else {
    console.warn(`[invites] status webhook for unknown SID ${messageSid}`);
  }

  return Response.json({ ok: "1" });
}
