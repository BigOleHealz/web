"use client";

import dynamic from "next/dynamic";
import { useState, useMemo } from "react";
import { Search, SlidersHorizontal, MapPin } from "lucide-react";
import EventCard from "@/components/events/EventCard";
import EventDetail from "@/components/events/EventDetail";
import EventFilters from "@/components/events/EventFilters";
import DateRangeFilter, { type DateRange } from "@/components/events/DateRangeFilter";
import InviteModal from "@/components/invite/InviteModal";
import { MOCK_EVENTS, type MockEvent } from "@/lib/mock-events";

// Leaflet requires browser APIs — import dynamically to skip SSR
const EventMap = dynamic(() => import("@/components/map/EventMap"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-zinc-950 flex items-center justify-center">
      <div className="w-8 h-8 rounded-full border-2 border-white/20 border-t-white animate-spin" />
    </div>
  ),
});

export default function Home() {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [dateRange, setDateRange] = useState<DateRange>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  const [inviteEvent, setInviteEvent] = useState<MockEvent | null>(null);

  const filteredEvents = useMemo(() => {
    return MOCK_EVENTS.filter((e) => {
      const matchesCategory =
        categoryFilter === "all" || e.category.slug === categoryFilter;
      const matchesSearch =
        !searchQuery ||
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.venue.name.toLowerCase().includes(searchQuery.toLowerCase());
      const eventStart = new Date(e.start_at);
      const matchesDate =
        !dateRange ||
        (eventStart >= dateRange.start && eventStart <= dateRange.end);
      return matchesCategory && matchesSearch && matchesDate;
    });
  }, [categoryFilter, searchQuery, dateRange]);

  const selectedEvent =
    MOCK_EVENTS.find((e) => e.id === selectedId) ?? null;

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setDetailOpen(true);
  };

  const handleCloseDetail = () => {
    setDetailOpen(false);
    setTimeout(() => setSelectedId(null), 300);
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950 text-white">
      {/* ── Left sidebar ── */}
      <div className="hidden md:flex flex-col w-80 lg:w-96 shrink-0 border-r border-white/8 bg-zinc-950/95 backdrop-blur-xl z-10">
        {/* Header */}
        <div className="p-4 border-b border-white/8 space-y-3">
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-white font-bold text-lg">
              <MapPin size={18} className="text-violet-400" />
              <span>Nearby</span>
            </div>
            <div className="ml-auto flex items-center gap-1 text-zinc-500 text-xs bg-white/5 px-2.5 py-1 rounded-full">
              <span>{filteredEvents.length} events</span>
            </div>
          </div>

          {/* Search */}
          <div className="flex items-center gap-2 bg-white/5 border border-white/8 rounded-xl px-3 py-2 focus-within:border-white/20 transition-colors">
            <Search size={14} className="text-zinc-500 shrink-0" />
            <input
              type="text"
              placeholder="Search events, venues…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-white text-sm placeholder:text-zinc-600 outline-none"
            />
            <button className="text-zinc-500 hover:text-white transition-colors">
              <SlidersHorizontal size={14} />
            </button>
          </div>

          {/* Category filters */}
          <EventFilters selected={categoryFilter} onChange={setCategoryFilter} />

          {/* Date range filter */}
          <div className="border-t border-white/8 pt-3">
            <DateRangeFilter value={dateRange} onChange={setDateRange} />
          </div>
        </div>

        {/* Event list */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {filteredEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-zinc-600 p-8">
              <MapPin size={32} />
              <p className="text-sm text-center">No events match your filters</p>
            </div>
          ) : (
            <div className="p-3 space-y-2">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  isSelected={event.id === selectedId}
                  onClick={() => handleSelect(event.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Map ── */}
      <div className="flex-1 relative">
        <EventMap
          events={filteredEvents}
          selectedId={selectedId}
          onSelect={handleSelect}
        />

        {/* Mobile: top search bar */}
        <div className="md:hidden absolute top-4 left-4 right-4 z-10 space-y-2">
          <div className="flex items-center gap-2 bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-2xl px-4 py-3 shadow-xl">
            <Search size={16} className="text-zinc-500 shrink-0" />
            <input
              type="text"
              placeholder="Search events nearby…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent text-white text-sm placeholder:text-zinc-500 outline-none"
            />
          </div>
          <div className="bg-zinc-900/90 backdrop-blur-xl border border-white/10 rounded-2xl p-2 shadow-xl">
            <EventFilters selected={categoryFilter} onChange={setCategoryFilter} />
          </div>
        </div>

        {/* Event count badge (desktop) */}
        <div className="hidden md:block absolute bottom-6 right-6 z-10 bg-zinc-900/90 backdrop-blur-sm border border-white/10 rounded-full px-3 py-1.5 text-xs text-zinc-400">
          Austin, TX · {filteredEvents.length} events this week
        </div>

        {/* ── Event detail panel (desktop: right slide-in) ── */}
        <div
          className={`hidden md:block absolute top-0 right-0 h-full w-80 lg:w-96 bg-zinc-900/95 backdrop-blur-xl border-l border-white/10 shadow-2xl transition-transform duration-300 ease-in-out z-20 ${
            detailOpen && selectedEvent ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <EventDetail
            event={selectedEvent}
            onClose={handleCloseDetail}
            onInvite={(e) => setInviteEvent(e)}
          />
        </div>

        {/* ── Event detail panel (mobile: bottom sheet) ── */}
        <div
          className={`md:hidden absolute inset-x-0 bottom-0 z-20 rounded-t-2xl bg-zinc-900 border-t border-white/10 shadow-2xl transition-transform duration-300 ease-in-out max-h-[75vh] ${
            detailOpen && selectedEvent ? "translate-y-0" : "translate-y-full"
          }`}
        >
          {/* drag handle */}
          <div className="flex justify-center pt-2.5 pb-1">
            <div className="w-10 h-1 rounded-full bg-white/20" />
          </div>
          <div className="h-full max-h-[calc(75vh-20px)]">
            <EventDetail
              event={selectedEvent}
              onClose={handleCloseDetail}
              onInvite={(e) => setInviteEvent(e)}
            />
          </div>
        </div>

        {/* ── Mobile event strip (when no detail open) ── */}
        {!detailOpen && (
          <div className="md:hidden absolute bottom-0 inset-x-0 z-10">
            <div className="flex gap-3 overflow-x-auto scrollbar-none p-4 pb-6">
              {filteredEvents.map((event) => (
                <div key={event.id} className="w-64 shrink-0">
                  <EventCard
                    event={event}
                    isSelected={event.id === selectedId}
                    onClick={() => handleSelect(event.id)}
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── Invite modal ── */}
      {inviteEvent && (
        <InviteModal event={inviteEvent} onClose={() => setInviteEvent(null)} />
      )}
    </div>
  );
}
