/**
 * Shared fixture data for MSW mock handlers.
 * Shapes must stay in sync with packages/openapi/openapi.yaml.
 */

export const MOCK_CATEGORY = {
  slug: "music",
  label: "Music",
};

export const MOCK_VENUE = {
  id: "11111111-1111-1111-1111-111111111111",
  name: "The Fillmore",
  address: "1805 Geary Blvd, San Francisco, CA 94115",
  lat: 37.7842,
  lng: -122.4329,
};

export const MOCK_EVENTS = [
  {
    id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
    title: "SF Jazz Festival 2026",
    description: "Three nights of world-class jazz at the historic Fillmore.",
    start_at: "2026-04-10T19:00:00Z",
    end_at: "2026-04-10T23:00:00Z",
    venue: MOCK_VENUE,
    category: MOCK_CATEGORY,
    price_min: 0,
    price_max: 45,
    image_url: "https://picsum.photos/seed/jazz/800/400",
    ticket_url: "https://example.com/tickets/jazz",
    distance_km: 1.2,
  },
  {
    id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
    title: "Tech Summit SF",
    description: "Two-day conference covering AI, web3, and the future of computing.",
    start_at: "2026-04-15T09:00:00Z",
    end_at: "2026-04-16T18:00:00Z",
    venue: {
      id: "22222222-2222-2222-2222-222222222222",
      name: "Moscone Center",
      address: "747 Howard St, San Francisco, CA 94103",
      lat: 37.7844,
      lng: -122.4002,
    },
    category: { slug: "tech", label: "Tech" },
    price_min: 199,
    price_max: 499,
    image_url: "https://picsum.photos/seed/tech/800/400",
    ticket_url: "https://example.com/tickets/tech",
    distance_km: 2.8,
  },
  {
    id: "cccccccc-cccc-cccc-cccc-cccccccccccc",
    title: "Golden Gate Park 5K",
    description: "Community fun run through Golden Gate Park.",
    start_at: "2026-04-20T08:00:00Z",
    end_at: "2026-04-20T11:00:00Z",
    venue: {
      id: "33333333-3333-3333-3333-333333333333",
      name: "Golden Gate Park",
      address: "Golden Gate Park, San Francisco, CA 94122",
      lat: 37.7694,
      lng: -122.4862,
    },
    category: { slug: "sports", label: "Sports" },
    price_min: 25,
    price_max: 25,
    image_url: "https://picsum.photos/seed/run/800/400",
    ticket_url: "https://example.com/tickets/5k",
    distance_km: 4.1,
  },
];

export const MOCK_USER = {
  id: "dddddddd-dddd-dddd-dddd-dddddddddddd",
  email: "testuser@example.com",
  name: "Test User",
  avatar_url: "https://i.pravatar.cc/150?u=testuser",
  oauth_provider: "google",
  created_at: "2026-01-01T00:00:00Z",
};

export const MOCK_INVITE = {
  id: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
  event_id: MOCK_EVENTS[0].id,
  sender_id: MOCK_USER.id,
  recipient_phone: "+14155551234",
  status: "pending",
  twilio_sid: "SM1234567890",
  deep_link: `https://app.example.com/events/${MOCK_EVENTS[0].id}?ref=invite`,
  sent_at: new Date().toISOString(),
  event: MOCK_EVENTS[0],
};

/** Builds a GeoJSON FeatureCollection from the mock events list. */
export function buildGeoJSON(events: typeof MOCK_EVENTS) {
  return {
    type: "FeatureCollection" as const,
    features: events
      .filter((e) => e.venue?.lat && e.venue?.lng)
      .map((e) => ({
        type: "Feature" as const,
        geometry: {
          type: "Point" as const,
          coordinates: [e.venue!.lng, e.venue!.lat],
        },
        properties: {
          id: e.id,
          title: e.title,
          category_slug: e.category?.slug,
          distance_km: e.distance_km,
        },
      })),
  };
}
