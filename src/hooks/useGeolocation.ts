"use client";

import { useEffect, useState } from "react";

export type GeolocationState =
  | { status: "idle" }
  | { status: "locating" }
  | { status: "resolved"; lat: number; lng: number }
  | { status: "denied" }
  | { status: "unavailable" };

const DEFAULT_CENTER = { lat: 34.052, lng: -118.243 }; // Los Angeles fallback

export function useGeolocation() {
  const [state, setState] = useState<GeolocationState>({ status: "idle" });

  useEffect(() => {
    if (!navigator.geolocation) {
      setState({ status: "unavailable" });
      return;
    }

    setState({ status: "locating" });

    const id = navigator.geolocation.getCurrentPosition(
      (pos) => {
        setState({
          status: "resolved",
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        if (err.code === GeolocationPositionError.PERMISSION_DENIED) {
          setState({ status: "denied" });
        } else {
          setState({ status: "unavailable" });
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60_000 }
    );

    // getCurrentPosition doesn't return a watchId, so nothing to clear
    return () => {};
  }, []);

  const center =
    state.status === "resolved"
      ? { lat: state.lat, lng: state.lng }
      : DEFAULT_CENTER;

  return { state, center };
}
