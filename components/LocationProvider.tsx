"use client";

import { createContext, useContext, useEffect, useState } from "react";

type LocationStatus = "idle" | "loading" | "resolved" | "denied" | "unavailable";

interface LocationContextValue {
  city: string | null;
  status: LocationStatus;
  fallback: string;
}

const FALLBACK_CITY = "Lagos";

const LocationContext = createContext<LocationContextValue>({
  city: null,
  status: "idle",
  fallback: FALLBACK_CITY,
});

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [city, setCity] = useState<string | null>(null);
  const [status, setStatus] = useState<LocationStatus>("idle");

  useEffect(() => {
    if (typeof window === "undefined" || !("geolocation" in navigator)) {
      setStatus("unavailable");
      return;
    }

    setStatus("loading");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { latitude, longitude } = position.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`
          );
          if (!res.ok) throw new Error("reverse geocode failed");
          const data = await res.json();
          const address = data.address || {};
          const place =
            address.city || address.town || address.village || address.county || address.state;

          if (place) {
            setCity(place);
            setStatus("resolved");
          } else {
            setStatus("unavailable");
          }
        } catch {
          setStatus("unavailable");
        }
      },
      () => {
        setStatus("denied");
      },
      { timeout: 8000, maximumAge: 10 * 60 * 1000 }
    );
  }, []);

  return (
    <LocationContext.Provider value={{ city, status, fallback: FALLBACK_CITY }}>
      {children}
    </LocationContext.Provider>
  );
}

export function useUserLocation() {
  return useContext(LocationContext);
}
