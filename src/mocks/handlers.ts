/**
 * MSW request handlers — one handler per Phase 1 API endpoint.
 * Import `handlers` into both the browser worker and any server-side setup.
 */
import { http, HttpResponse } from "msw";
import {
  MOCK_EVENTS,
  MOCK_INVITE,
  MOCK_USER,
  buildGeoJSON,
} from "./fixtures";

const BASE = "/api/v1";

export const handlers = [
  // ── GET /events ────────────────────────────────────────────────────────
  http.get(`${BASE}/events`, ({ request }) => {
    const url = new URL(request.url);
    const q = url.searchParams.get("q")?.toLowerCase();
    const categorySlug = url.searchParams.get("category_slugs");
    const limit = Number(url.searchParams.get("limit") ?? 20);

    let events = [...MOCK_EVENTS];

    if (q) {
      events = events.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.description?.toLowerCase().includes(q)
      );
    }

    if (categorySlug) {
      const slugs = categorySlug.split(",");
      events = events.filter((e) => slugs.includes(e.category?.slug ?? ""));
    }

    events = events.slice(0, limit);

    return HttpResponse.json({
      data: events,
      total: events.length,
      cursor: null,
    });
  }),

  // ── GET /events/nearby ─────────────────────────────────────────────────
  http.get(`${BASE}/events/nearby`, ({ request }) => {
    const url = new URL(request.url);
    const limit = Number(url.searchParams.get("limit") ?? 20);
    const events = MOCK_EVENTS.slice(0, limit);

    return HttpResponse.json({
      data: events,
      total: events.length,
      cursor: null,
      geojson: buildGeoJSON(events),
    });
  }),

  // ── GET /events/:id ────────────────────────────────────────────────────
  http.get(`${BASE}/events/:id`, ({ params }) => {
    const event = MOCK_EVENTS.find((e) => e.id === params.id);
    if (!event) {
      return HttpResponse.json({ detail: "Not found" }, { status: 404 });
    }
    return HttpResponse.json({ ...event, source: "mock", external_id: null, embedding_id: null, created_at: "2026-01-01T00:00:00Z" });
  }),

  // ── GET /users/me ──────────────────────────────────────────────────────
  http.get(`${BASE}/users/me`, () => {
    return HttpResponse.json(MOCK_USER);
  }),

  // ── PATCH /users/me ────────────────────────────────────────────────────
  http.patch(`${BASE}/users/me`, async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ ...MOCK_USER, ...body });
  }),

  // ── GET /users/me/saved ────────────────────────────────────────────────
  http.get(`${BASE}/users/me/saved`, () => {
    return HttpResponse.json({
      data: MOCK_EVENTS.slice(0, 1),
      total: 1,
      cursor: null,
    });
  }),

  // ── POST /user-events ──────────────────────────────────────────────────
  http.post(`${BASE}/user-events`, async ({ request }) => {
    const body = (await request.json()) as { event_id: string; action: string };
    return HttpResponse.json(
      {
        user_id: MOCK_USER.id,
        event_id: body.event_id,
        action: body.action,
        created_at: new Date().toISOString(),
      },
      { status: 201 }
    );
  }),

  // ── POST /invites ──────────────────────────────────────────────────────
  http.post(`${BASE}/invites`, async ({ request }) => {
    const body = (await request.json()) as {
      event_id: string;
      recipient_phone: string;
    };
    const event = MOCK_EVENTS.find((e) => e.id === body.event_id);
    return HttpResponse.json(
      {
        ...MOCK_INVITE,
        event_id: body.event_id,
        recipient_phone: body.recipient_phone,
        event: event ?? null,
        sent_at: new Date().toISOString(),
      },
      { status: 201 }
    );
  }),

  // ── GET /invites/:id ───────────────────────────────────────────────────
  http.get(`${BASE}/invites/:id`, ({ params }) => {
    if (params.id !== MOCK_INVITE.id) {
      return HttpResponse.json({ detail: "Not found" }, { status: 404 });
    }
    return HttpResponse.json(MOCK_INVITE);
  }),
];
