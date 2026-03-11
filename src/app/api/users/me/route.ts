/**
 * GET  /api/users/me  — current user profile
 * PATCH /api/users/me — update name / avatar_url
 */
import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/api-auth";

export async function GET() {
  const { userId, error } = await requireAuth();
  if (error) return error;

  const user = await prisma.users.findUnique({ where: { id: userId } });
  if (!user) return Response.json({ error: "User not found" }, { status: 404 });

  return Response.json({
    id: user.id,
    email: user.email,
    name: user.name,
    avatar_url: user.avatar_url,
    oauth_provider: user.oauth_provider,
    created_at: user.created_at,
  });
}

export async function PATCH(req: NextRequest) {
  const { userId, error } = await requireAuth();
  if (error) return error;

  const body = await req.json().catch(() => ({}));
  const updates: { name?: string; avatar_url?: string } = {};
  if (typeof body.name === "string") updates.name = body.name;
  if (typeof body.avatar_url === "string") updates.avatar_url = body.avatar_url;

  const user = await prisma.users.update({
    where: { id: userId },
    data: updates,
  });

  return Response.json({
    id: user.id,
    email: user.email,
    name: user.name,
    avatar_url: user.avatar_url,
    oauth_provider: user.oauth_provider,
    created_at: user.created_at,
  });
}
