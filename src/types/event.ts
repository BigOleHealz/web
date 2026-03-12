export type Event = {
  id: string;
  title: string;
  description: string | null;
  start_at: string;
  end_at: string | null;
  category: { slug: string; label: string };
  venue: {
    id: string;
    name: string;
    address: string | null;
    lat: number;
    lng: number;
  };
  price_min: number | null;
  price_max: number | null;
  image_url: string | null;
  ticket_url: string | null;
  ticket_links: { source: string; url: string; type: string }[] | null;
  distance_km: number | null;
};
