/**
 * GET /api/contacts/google — fetch the user's Google contacts
 *
 * Requires the user to have granted the contacts.readonly scope at sign-in.
 * Returns an array of { name, phone } objects.
 */
import { requireAuth } from "@/lib/api-auth";
import { prisma } from "@/lib/prisma";

const PEOPLE_API =
  "https://people.googleapis.com/v1/people/me/connections";
const PAGE_SIZE = 100;

interface Contact {
  name: string | null;
  phone: string | null;
}

async function fetchAllContacts(accessToken: string): Promise<Contact[]> {
  const contacts: Contact[] = [];
  let pageToken: string | null = null;

  while (true) {
    const params = new URLSearchParams({
      personFields: "names,phoneNumbers",
      pageSize: String(PAGE_SIZE),
    });
    if (pageToken) params.set("pageToken", pageToken);

    const res = await fetch(`${PEOPLE_API}?${params}`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (res.status === 401) {
      console.warn("[contacts] Google access token expired or revoked");
      break;
    }
    if (!res.ok) break;

    const data = await res.json();

    for (const person of data.connections ?? []) {
      const names: { displayName?: string }[] = person.names ?? [];
      const phones: { canonicalForm?: string; value?: string }[] =
        person.phoneNumbers ?? [];
      const name = names[0]?.displayName ?? null;
      const phone = phones[0]?.canonicalForm ?? phones[0]?.value ?? null;
      if (name || phone) contacts.push({ name, phone });
    }

    pageToken = data.nextPageToken ?? null;
    if (!pageToken) break;
  }

  return contacts;
}

export async function GET() {
  const { userId, error } = await requireAuth();
  if (error) return error;

  const tokenRow = await prisma.oauth_tokens.findUnique({
    where: { user_id: userId },
  });

  if (!tokenRow) {
    return Response.json(
      { error: "No Google token found — re-sign-in to grant contacts access" },
      { status: 403 }
    );
  }

  const contacts = await fetchAllContacts(tokenRow.access_token);
  return Response.json(contacts);
}
