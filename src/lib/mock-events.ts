/**
 * Mock event data for Phase 4 UI development.
 * Replace with real API calls once GET /api/events/nearby is implemented.
 */

export type Category = {
  slug: string;
  label: string;
  color: string;
};

export const CATEGORIES: Category[] = [
  { slug: "all", label: "All", color: "bg-zinc-800 text-white" },
  { slug: "music", label: "Music", color: "bg-purple-600 text-white" },
  { slug: "tech", label: "Tech", color: "bg-blue-600 text-white" },
  { slug: "food", label: "Food & Drink", color: "bg-orange-500 text-white" },
  { slug: "sports", label: "Sports", color: "bg-green-600 text-white" },
  { slug: "arts", label: "Arts", color: "bg-pink-600 text-white" },
  { slug: "comedy", label: "Comedy", color: "bg-yellow-500 text-black" },
];

export type MockEvent = {
  id: string;
  title: string;
  description: string;
  start_at: string;
  end_at: string | null;
  category: { slug: string; label: string };
  venue: { id: string; name: string; address: string; lat: number; lng: number };
  price_min: number | null;
  price_max: number | null;
  image_url: string;
  ticket_url: string | null;
  distance_km: number;
};

/** Returns an ISO string for a date offset from today by `days`, at the given hour (UTC). */
function fromToday(days: number, hour = 20): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + days);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString();
}

/** Next occurrence of a given weekday (0=Sun … 6=Sat), offset from today. */
function nextWeekday(targetDay: number, hour = 20): string {
  const d = new Date();
  const today = d.getUTCDay();
  const diff = (targetDay - today + 7) % 7 || 7; // at least 1 day ahead
  d.setUTCDate(d.getUTCDate() + diff);
  d.setUTCHours(hour, 0, 0, 0);
  return d.toISOString();
}

export const MOCK_EVENTS: MockEvent[] = [
  {
    id: "1",
    title: "Gallery Opening: Neon & Concrete",
    description: "Local artist collective presents their debut group show exploring urban texture through neon photography and mixed-media sculpture.",
    start_at: fromToday(0, 18),   // tonight
    end_at: fromToday(0, 21),
    category: { slug: "arts", label: "Arts" },
    venue: { id: "v6", name: "The Contemporary Austin", address: "700 Congress Ave, Austin, TX", lat: 30.2664, lng: -97.7423 },
    price_min: 0,
    price_max: 0,
    image_url: "https://images.unsplash.com/photo-1531913764164-f85c52e6e654?w=800&q=80",
    ticket_url: null,
    distance_km: 0.5,
  },
  {
    id: "2",
    title: "Comedy Night: Hometown Heroes",
    description: "Five of Austin's funniest stand-ups take the stage at Cap City for a night of local jokes, observational humor, and audience participation.",
    start_at: fromToday(1, 21),   // tomorrow night
    end_at: fromToday(1, 23),
    category: { slug: "comedy", label: "Comedy" },
    venue: { id: "v5", name: "Cap City Comedy Club", address: "8120 Research Blvd, Austin, TX", lat: 30.3602, lng: -97.7258 },
    price_min: 18,
    price_max: 22,
    image_url: "https://images.unsplash.com/photo-1527224538127-a4c4e08f8eca?w=800&q=80",
    ticket_url: "https://capcitycomedy.com",
    distance_km: 5.6,
  },
  {
    id: "3",
    title: "East Austin Taco Festival",
    description: "Over 30 local taquerías compete for the crown. Margarita garden, live cumbia, and a hot sauce competition you won't forget.",
    start_at: nextWeekday(6, 11), // this Saturday
    end_at: nextWeekday(6, 20),
    category: { slug: "food", label: "Food & Drink" },
    venue: { id: "v3", name: "Fiesta Gardens", address: "2101 Jesse Segovia St, Austin, TX", lat: 30.2554, lng: -97.7144 },
    price_min: 15,
    price_max: 25,
    image_url: "https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=800&q=80",
    ticket_url: "https://taconfest.com",
    distance_km: 2.4,
  },
  {
    id: "4",
    title: "Austin FC vs. Portland Timbers",
    description: "MLS Western Conference matchup at Q2 Stadium. Austin FC look to extend their home winning streak against a tough Timbers side.",
    start_at: nextWeekday(0, 19), // this Sunday
    end_at: nextWeekday(0, 21),
    category: { slug: "sports", label: "Sports" },
    venue: { id: "v4", name: "Q2 Stadium", address: "10414 McKalla Pl, Austin, TX", lat: 30.3874, lng: -97.7197 },
    price_min: 28,
    price_max: 120,
    image_url: "https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=800&q=80",
    ticket_url: "https://austinfc.com",
    distance_km: 8.1,
  },
  {
    id: "5",
    title: "SXSW Tech Summit: AI & the Future of Work",
    description: "Panels and demos from leading AI researchers, founders, and investors. Topics include LLM deployment, agentic systems, and what it means for knowledge workers.",
    start_at: fromToday(9, 9),    // ~next week
    end_at: fromToday(9, 18),
    category: { slug: "tech", label: "Tech" },
    venue: { id: "v2", name: "Austin Convention Center", address: "500 E Cesar Chavez St, Austin, TX", lat: 30.2627, lng: -97.7404 },
    price_min: 0,
    price_max: 0,
    image_url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80",
    ticket_url: null,
    distance_km: 0.8,
  },
  {
    id: "6",
    title: "Tame Impala — Live at Stubb's",
    description: "Psychedelic rock legends Tame Impala perform under the Austin stars at the iconic Stubb's Amphitheater. Expect a mind-bending set featuring tracks from Currents, The Slow Rush, and more.",
    start_at: fromToday(11, 20),  // ~2 weeks out
    end_at: fromToday(11, 23),
    category: { slug: "music", label: "Music" },
    venue: { id: "v1", name: "Stubb's Amphitheater", address: "801 Red River St, Austin, TX", lat: 30.2672, lng: -97.7341 },
    price_min: 45,
    price_max: 85,
    image_url: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800&q=80",
    ticket_url: "https://stubbs.com",
    distance_km: 1.2,
  },
];
