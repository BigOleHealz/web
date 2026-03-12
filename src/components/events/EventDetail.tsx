"use client";

import { format } from "date-fns";
import {
  X,
  MapPin,
  Clock,
  ExternalLink,
  Share2,
  UserPlus,
  Calendar,
} from "lucide-react";
import type { Event } from "@/types/event";

const CATEGORY_COLORS: Record<string, string> = {
  music: "bg-purple-500/20 text-purple-300",
  tech: "bg-blue-500/20 text-blue-300",
  food: "bg-orange-500/20 text-orange-300",
  sports: "bg-green-500/20 text-green-300",
  arts: "bg-pink-500/20 text-pink-300",
  comedy: "bg-yellow-500/20 text-yellow-300",
};

function priceLabel(min: number | null, max: number | null): string {
  if (min === null) return "—";
  if (min === 0 && max === 0) return "Free";
  if (min === 0 && max) return `Up to $${max}`;
  if (min && max && min === max) return `$${min}`;
  if (min && max) return `$${min}–$${max}`;
  if (min) return `From $${min}`;
  return "—";
}

interface EventDetailProps {
  event: Event | null;
  onClose: () => void;
  onInvite: (event: Event) => void;
}

export default function EventDetail({ event, onClose, onInvite }: EventDetailProps) {
  if (!event) return null;

  const badgeClass =
    CATEGORY_COLORS[event.category.slug] ?? "bg-zinc-500/20 text-zinc-300";
  const price = priceLabel(event.price_min, event.price_max);
  const startDate = new Date(event.start_at);
  const endDate = event.end_at ? new Date(event.end_at) : null;

  return (
    <div className="flex flex-col h-full">
      {/* Image hero */}
      <div className="relative h-48 shrink-0 overflow-hidden rounded-t-2xl">
        {event.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={event.image_url}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-zinc-800 to-zinc-700" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 backdrop-blur-sm flex items-center justify-center text-white hover:bg-black/70 transition-colors"
        >
          <X size={16} />
        </button>
        <div className="absolute bottom-3 left-4">
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${badgeClass}`}>
            {event.category.label}
          </span>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-4">
        <div>
          <h2 className="text-xl font-bold text-white leading-tight">{event.title}</h2>
        </div>

        {/* Details grid */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-white/5 rounded-xl p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-zinc-500 text-xs">
              <Calendar size={12} />
              <span>Date & Time</span>
            </div>
            <p className="text-white text-sm font-medium">
              {format(startDate, "EEE, MMM d")}
            </p>
            <p className="text-zinc-400 text-xs">
              {format(startDate, "h:mm a")}
              {endDate && ` – ${format(endDate, "h:mm a")}`}
            </p>
          </div>

          <div className="bg-white/5 rounded-xl p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-zinc-500 text-xs">
              <Clock size={12} />
              <span>Price</span>
            </div>
            <p className="text-white text-sm font-medium">{price}</p>
            <p className="text-zinc-400 text-xs">
              {event.distance_km != null ? `${event.distance_km.toFixed(1)} km away` : "—"}
            </p>
          </div>
        </div>

        <div className="bg-white/5 rounded-xl p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-zinc-500 text-xs">
            <MapPin size={12} />
            <span>Venue</span>
          </div>
          <p className="text-white text-sm font-medium">{event.venue.name}</p>
          <p className="text-zinc-400 text-xs">{event.venue.address}</p>
        </div>

        <div className="space-y-1">
          <p className="text-zinc-500 text-xs uppercase tracking-wider font-medium">About</p>
          <p className="text-zinc-300 text-sm leading-relaxed">{event.description}</p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="p-4 border-t border-white/10 space-y-2 shrink-0">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onInvite(event)}
            className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
          >
            <UserPlus size={15} />
            Invite
          </button>
          <button
            className="flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white text-sm font-medium py-2.5 rounded-xl transition-colors"
          >
            <Share2 size={15} />
            Share
          </button>
        </div>
        {event.ticket_url ? (
          <a
            href={event.ticket_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 bg-white text-black text-sm font-semibold py-3 rounded-xl hover:bg-zinc-100 transition-colors w-full"
          >
            Get Tickets
            <ExternalLink size={14} />
          </a>
        ) : (
          <button className="w-full bg-white/20 text-white/50 text-sm font-medium py-3 rounded-xl cursor-not-allowed">
            Free Entry
          </button>
        )}
      </div>
    </div>
  );
}
