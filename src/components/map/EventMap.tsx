"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef, useState } from "react";
import type { Event } from "@/types/event";

const CATEGORY_COLORS: Record<string, string> = {
  music: "#a855f7",
  tech: "#3b82f6",
  food: "#f97316",
  sports: "#22c55e",
  arts: "#ec4899",
  comedy: "#eab308",
};

function makeMarkerHtml(color: string, selected: boolean): string {
  const size = selected ? 44 : 36;
  const dotSize = selected ? 10 : 8;
  const border = selected ? "3px solid white" : "2px solid rgba(255,255,255,0.5)";
  return `<div style="width:${size}px;height:${size}px;border-radius:50%;background:${color};border:${border};display:flex;align-items:center;justify-content:center;box-shadow:0 4px 12px rgba(0,0,0,.5);cursor:pointer"><div style="width:${dotSize}px;height:${dotSize}px;border-radius:50%;background:white"></div></div>`;
}

// Pulsing blue dot — same style as Google Maps "you are here"
const USER_LOCATION_HTML = `
  <div style="position:relative;width:20px;height:20px">
    <div style="
      position:absolute;inset:0;border-radius:50%;
      background:rgba(59,130,246,0.25);
      animation:pulse-ring 2s ease-out infinite;
    "></div>
    <div style="
      position:absolute;inset:3px;border-radius:50%;
      background:#3b82f6;border:2.5px solid white;
      box-shadow:0 2px 8px rgba(59,130,246,0.6);
    "></div>
  </div>
`;

function ensurePulseStyle() {
  if (document.getElementById("map-pulse-style")) return;
  const style = document.createElement("style");
  style.id = "map-pulse-style";
  style.textContent = `
    @keyframes pulse-ring {
      0%   { transform: scale(0.8); opacity: 0.8; }
      70%  { transform: scale(2.4); opacity: 0;   }
      100% { transform: scale(2.4); opacity: 0;   }
    }
  `;
  document.head.appendChild(style);
}

interface EventMapProps {
  events: Event[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** Map centre — falls back to Los Angeles if not provided */
  initialCenter?: { lat: number; lng: number };
  /** When true, renders the blue "you are here" marker at initialCenter */
  showUserMarker?: boolean;
}

export default function EventMap({
  events,
  selectedId,
  onSelect,
  initialCenter,
  showUserMarker = false,
}: EventMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef     = useRef<any>(null);
  const leafletRef = useRef<any>(null);       // Leaflet module, set once after async import
  const userMarkerRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);       // All active event markers

  // Bridge between the async map init and the synchronous markers effect.
  // Flipping this to true causes the markers effect to run after the map is ready.
  const [isMapReady, setIsMapReady] = useState(false);

  // Keep a stable ref to onSelect so marker click handlers never go stale,
  // and the markers effect doesn't re-run just because the parent re-renders.
  const onSelectRef = useRef(onSelect);
  useEffect(() => { onSelectRef.current = onSelect; });

  const centerLat = initialCenter?.lat ?? 34.052;
  const centerLng = initialCenter?.lng ?? -118.243;

  // ── Effect 1: Initialise Leaflet map exactly once ──────────────────────
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;

      if (!document.querySelector('link[href*="leaflet"]')) {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
        document.head.appendChild(link);
      }

      ensurePulseStyle();

      if (cancelled || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        center: [centerLat, centerLng],
        zoom: 13,
        zoomControl: false,
        attributionControl: false,
      });

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        { subdomains: "abcd", maxZoom: 20 },
      ).addTo(map);

      L.control.zoom({ position: "bottomright" }).addTo(map);

      if (showUserMarker) {
        const icon = L.divIcon({
          className: "",
          iconSize: [20, 20],
          iconAnchor: [10, 10],
          html: USER_LOCATION_HTML,
        });
        userMarkerRef.current = L.marker(
          [centerLat, centerLng],
          { icon, zIndexOffset: 1000 },
        ).addTo(map);
      }

      leafletRef.current = L;
      mapRef.current = map;
      setIsMapReady(true); // ← triggers the markers effect for the first time
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current     = null;
        leafletRef.current = null;
        userMarkerRef.current = null;
        markersRef.current = [];
      }
      setIsMapReady(false);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Effect 2: Sync event markers whenever events or selection changes ──
  // This effect re-runs whenever `events`, `selectedId`, or `isMapReady`
  // changes. It clears all existing markers before rebuilding, guaranteeing
  // no duplicates and no stale click handlers.
  useEffect(() => {
    if (!isMapReady || !mapRef.current || !leafletRef.current) return;

    const L   = leafletRef.current;
    const map = mapRef.current;

    // Remove every existing event marker from the map
    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    // Re-add a marker for each event
    events.forEach((event) => {
      // Skip events without valid coordinates
      if (!event.venue.lat || !event.venue.lng) return;

      const color      = CATEGORY_COLORS[event.category.slug] ?? "#6b7280";
      const isSelected = event.id === selectedId;
      const size       = isSelected ? 44 : 36;

      const icon = L.divIcon({
        className: "",
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        html: makeMarkerHtml(color, isSelected),
      });

      const marker = L.marker([event.venue.lat, event.venue.lng], { icon }).addTo(map);
      marker.on("click", () => onSelectRef.current(event.id));
      markersRef.current.push(marker);
    });
  }, [isMapReady, events, selectedId]);

  // ── Effect 3: Re-centre + move user marker when geolocation resolves ───
  useEffect(() => {
    if (!mapRef.current || !initialCenter) return;

    mapRef.current.flyTo([initialCenter.lat, initialCenter.lng], 13, {
      animate: true,
      duration: 1.2,
    });

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([initialCenter.lat, initialCenter.lng]);
    }
  }, [initialCenter?.lat, initialCenter?.lng]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Effect 4: Pan to selected event ────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || !selectedId) return;
    const event = events.find((e) => e.id === selectedId);
    if (!event) return;
    mapRef.current.setView([event.venue.lat, event.venue.lng], 14, {
      animate: true,
      duration: 0.5,
    });
  }, [selectedId, events]);

  return (
    <div ref={containerRef} className="w-full h-full" style={{ background: "#1a1a2e" }} />
  );
}
