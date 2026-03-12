"use client";

import { format } from "date-fns";
import { MapPin, Clock, Ticket } from "lucide-react";
import type { Event } from "@/types/event";

interface EventCardProps {
  event: Event;
  isSelected?: boolean;
  onClick: () => void;
}

const CATEGORY_COLORS: Record<string, string> = {
  music: "bg-purple-500/15 text-purple-300 ring-purple-500/20",
  tech: "bg-blue-500/15 text-blue-300 ring-blue-500/20",
  food: "bg-orange-500/15 text-orange-300 ring-orange-500/20",
  sports: "bg-green-500/15 text-green-300 ring-green-500/20",
  arts: "bg-pink-500/15 text-pink-300 ring-pink-500/20",
  comedy: "bg-yellow-500/15 text-yellow-300 ring-yellow-500/20",
};

function priceLabel(min: number | null, max: number | null): string {
  if (min === null) return "";
  if (min === 0 && max === 0) return "Free";
  if (min === 0 && max) return `Up to $${max}`;
  if (min && max && min === max) return `$${min}`;
  if (min && max) return `$${min}–$${max}`;
  if (min) return `From $${min}`;
  return "";
}

export default function EventCard({ event, isSelected, onClick }: EventCardProps) {
  const badgeClass =
    CATEGORY_COLORS[event.category.slug] ?? "bg-zinc-500/15 text-zinc-300 ring-zinc-500/20";
  const price = priceLabel(event.price_min, event.price_max);
  const startDate = new Date(event.start_at);

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-xl overflow-hidden transition-all duration-200 group ${
        isSelected
          ? "ring-2 ring-white/30 bg-white/10"
          : "bg-white/5 hover:bg-white/10 ring-1 ring-white/10 hover:ring-white/20"
      }`}
    >
      <div className="relative h-32 overflow-hidden">
        {event.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.image_url}
            alt={event.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-zinc-800 to-zinc-700" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-2 left-3 right-3 flex items-end justify-between">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ring-1 ${badgeClass}`}>
            {event.category.label}
          </span>
          {price && (
            <span className="text-xs font-semibold text-white bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-full">
              {price}
            </span>
          )}
        </div>
      </div>

      <div className="p-3 space-y-2">
        <h3 className="font-semibold text-white text-sm leading-snug line-clamp-2">
          {event.title}
        </h3>
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-zinc-400 text-xs">
            <Clock size={11} className="shrink-0" />
            <span>{format(startDate, "EEE, MMM d · h:mm a")}</span>
          </div>
          <div className="flex items-center gap-1.5 text-zinc-400 text-xs">
            <MapPin size={11} className="shrink-0" />
            <span className="truncate">{event.venue.name}</span>
            <span className="shrink-0 text-zinc-600">·</span>
            {event.distance_km != null && (
              <span className="shrink-0 text-zinc-500">{event.distance_km.toFixed(1)} km</span>
            )}
          </div>
        </div>
      </div>
    </button>
  );
}
