import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Event } from "@/types/event";

const DEFAULT_RADIUS_KM = 50;
const MAX_RADIUS_KM = 200;
const MAX_LIMIT = 100;

const VALID_SLUGS = new Set([
  "music", "tech", "food", "sports", "arts", "comedy",
  "business", "community", "wellness", "outdoor", "charity",
  "education", "family", "entertainment", "hobbies", "culture",
  "fashion", "politics", "spirituality", "auto", "lifestyle", "other",
]);

type RawRow = {
  id: string;
  title: string;
  description: string | null;
  start_at: Date;
  end_at: Date | null;
  ticket_url: string | null;
  ticket_links: unknown;
  price_min: number | null;
  price_max: number | null;
  image_url: string | null;
  venue_id: string | null;
  venue_name: string | null;
  venue_address: string | null;
  lat: number | null;
  lng: number | null;
  category_slug: string | null;
  category_label: string | null;
  distance_km: number | null;
};

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;

  const lat = parseFloat(searchParams.get("lat") ?? "");
  const lng = parseFloat(searchParams.get("lng") ?? "");
  const hasLocation = !isNaN(lat) && !isNaN(lng);

  const radiusKm = Math.min(
    parseFloat(searchParams.get("radius_km") ?? String(DEFAULT_RADIUS_KM)) || DEFAULT_RADIUS_KM,
    MAX_RADIUS_KM,
  );

  const limit = Math.min(
    parseInt(searchParams.get("limit") ?? "50", 10) || 50,
    MAX_LIMIT,
  );

  const rawCategory = searchParams.get("category") ?? "";
  const category = VALID_SLUGS.has(rawCategory) ? rawCategory : null;

  const q = searchParams.get("q")?.trim() ?? "";
  const searchPattern = q ? `%${q}%` : null;

  const startAfter = searchParams.get("start_after")
    ? new Date(searchParams.get("start_after")!)
    : new Date();

  const endBefore = searchParams.get("end_before")
    ? new Date(searchParams.get("end_before")!)
    : null;

  // ── Build parameterized query ───────────────────────────────────────────
  // We track parameter index manually to avoid off-by-one bugs.
  // All user-supplied values go through parameterization — never interpolated.
  const args: unknown[] = [];
  let idx = 0;
  const bind = (value: unknown) => {
    args.push(value);
    return `$${++idx}`;
  };

  const conditions: string[] = [
    "e.canonical_id IS NULL",
    "v.location IS NOT NULL",
  ];

  // Geo radius — push lng/lat/radius first so $1/$2 can be reused in SELECT
  let lngRef = "NULL";
  let latRef = "NULL";
  if (hasLocation) {
    lngRef = bind(lng);   // $1
    latRef = bind(lat);   // $2
    const radiusRef = bind(radiusKm * 1000); // $3 (metres)
    conditions.push(
      `ST_DWithin(v.location, ST_MakePoint(${lngRef}, ${latRef})::geography, ${radiusRef})`
    );
  }

  // Date filters
  const startRef = bind(startAfter);
  conditions.push(`e.start_at >= ${startRef}`);

  if (endBefore) {
    conditions.push(`e.start_at <= ${bind(endBefore)}`);
  }

  if (category) {
    conditions.push(`c.slug = ${bind(category)}`);
  }

  if (searchPattern) {
    const sp = bind(searchPattern);
    conditions.push(`(e.title ILIKE ${sp} OR v.name ILIKE ${sp})`);
  }

  const limitRef = bind(limit);

  const distanceExpr = hasLocation
    ? `ST_Distance(v.location, ST_MakePoint(${lngRef}, ${latRef})::geography) / 1000.0`
    : "NULL";

  const orderClause = hasLocation ? "distance_km ASC NULLS LAST" : "e.start_at ASC";

  const sql = `
    SELECT
      e.id::text,
      e.title,
      e.description,
      e.start_at,
      e.end_at,
      e.ticket_url,
      e.ticket_links,
      e.price_min::float  AS price_min,
      e.price_max::float  AS price_max,
      e.image_url,
      v.id::text          AS venue_id,
      v.name              AS venue_name,
      v.address           AS venue_address,
      ST_Y(v.location::geometry) AS lat,
      ST_X(v.location::geometry) AS lng,
      c.slug              AS category_slug,
      c.label             AS category_label,
      ${distanceExpr}     AS distance_km
    FROM   events    e
    LEFT JOIN venues     v ON v.id = e.venue_id
    LEFT JOIN categories c ON c.id = e.category_id
    WHERE  ${conditions.join(" AND ")}
    ORDER  BY ${orderClause}
    LIMIT  ${limitRef}
  `;

  try {
    const rows = await prisma.$queryRawUnsafe<RawRow[]>(sql, ...args);

    const events: Event[] = rows.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      start_at: r.start_at.toISOString(),
      end_at: r.end_at?.toISOString() ?? null,
      category: {
        slug: r.category_slug ?? "other",
        label: r.category_label ?? "Other",
      },
      venue: {
        id: r.venue_id ?? "",
        name: r.venue_name ?? "Unknown venue",
        address: r.venue_address,
        lat: r.lat ?? 0,
        lng: r.lng ?? 0,
      },
      price_min: r.price_min,
      price_max: r.price_max,
      image_url: r.image_url,
      ticket_url: r.ticket_url,
      ticket_links: Array.isArray(r.ticket_links)
        ? (r.ticket_links as Event["ticket_links"])
        : null,
      distance_km:
        r.distance_km != null ? parseFloat(r.distance_km.toString()) : null,
    }));

    return NextResponse.json({ data: events, total: events.length });
  } catch (err) {
    console.error("[GET /api/events] SQL error:", err);
    return NextResponse.json(
      { error: "Failed to fetch events", detail: String(err) },
      { status: 500 },
    );
  }
}
