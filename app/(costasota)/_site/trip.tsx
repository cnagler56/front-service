"use client";

import { createContext, useContext, useState } from "react";

type Trip = { guests: number; arrive: string; leave: string };
type Shared = Trip & { change: (part: Partial<Trip>) => void };
const start: Trip = { guests: 12, arrive: "", leave: "" };
const TripContext = createContext<Shared>({ ...start, change: () => {} });

/** Sits in the layout, so the party size from Beds and the dates from Availability are filled in on Contact. */
export function TripProvider({ children }: { children: React.ReactNode }) {
  const [trip, setTrip] = useState(start);
  return <TripContext value={{ ...trip, change: (part) => setTrip((t) => ({ ...t, ...part })) }}>{children}</TripContext>;
}

export const useTrip = () => useContext(TripContext);
