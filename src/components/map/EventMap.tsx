"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useRef } from "react";
import type { MockEvent } from "@/lib/mock-events";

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

interface EventMapProps {
  events: MockEvent[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export default function EventMap({ events, selectedId, onSelect }: EventMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    let cancelled = false;

    (async () => {
      const L = (await import("leaflet")).default;
      // Leaflet's CSS must be loaded at runtime; TypeScript doesn't know about .css modules
      const link = document.createElement("link");
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);

      if (cancelled || !containerRef.current) return;

      const map = L.map(containerRef.current, {
        center: [30.267, -97.743],
        zoom: 13,
        zoomControl: false,
        attributionControl: false,
      });

      L.tileLayer(
        "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        { subdomains: "abcd", maxZoom: 20 }
      ).addTo(map);

      L.control.zoom({ position: "bottomright" }).addTo(map);

      events.forEach((event) => {
        const color = CATEGORY_COLORS[event.category.slug] ?? "#ffffff";
        const isSelected = event.id === selectedId;
        const size = isSelected ? 44 : 36;

        const icon = L.divIcon({
          className: "",
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
          html: makeMarkerHtml(color, isSelected),
        });

        const marker = L.marker([event.venue.lat, event.venue.lng], { icon }).addTo(map);
        marker.on("click", () => onSelect(event.id));
      });

      mapRef.current = map;
    })();

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pan to selected event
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
