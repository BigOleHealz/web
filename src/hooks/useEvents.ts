"use client";

import { useEffect, useRef, useState } from "react";
import type { Event } from "@/types/event";
import type { DateRange } from "@/components/events/DateRangeFilter";

export type EventFilters = {
  category?: string;
  q?: string;
  dateRange?: DateRange;
};

export type UseEventsState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; events: Event[] }
  | { status: "error"; message: string };

/**
 * Fetches events from GET /api/events, re-fetching whenever the
 * location or filters change.  Debounces rapid filter changes by 300ms.
 */
export function useEvents(
  center: { lat: number; lng: number } | null,
  filters: EventFilters = {},
  radiusKm = 100,
) {
  const [state, setState] = useState<UseEventsState>({ status: "idle" });
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!center) return;

    // Debounce rapid changes (search typing, filter toggling)
    if (timerRef.current) clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      // Cancel any in-flight request
      if (abortRef.current) abortRef.current.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setState({ status: "loading" });

      const params = new URLSearchParams({
        lat: center.lat.toString(),
        lng: center.lng.toString(),
        radius_km: radiusKm.toString(),
      });

      if (filters.category && filters.category !== "all") {
        params.set("category", filters.category);
      }
      if (filters.q?.trim()) {
        params.set("q", filters.q.trim());
      }
      if (filters.dateRange) {
        params.set("start_after", filters.dateRange.start.toISOString());
        params.set("end_before", filters.dateRange.end.toISOString());
      }

      try {
        const res = await fetch(`/api/events?${params}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        console.log("[useEvents] received events:", json.data);
        setState({ status: "success", events: json.data ?? [] });
      } catch (err) {
        if ((err as Error).name === "AbortError") return; // superseded request
        setState({ status: "error", message: (err as Error).message });
      }
    }, 300);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [
    center?.lat,
    center?.lng,
    radiusKm,
    filters.category,
    filters.q,
    filters.dateRange,
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  const events = state.status === "success" ? state.events : [];
  return { state, events };
}
