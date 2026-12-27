"use client";

import { createContext, useContext, useState } from "react";

const Guests = createContext<{ guests: number; setGuests: (n: number) => void }>({ guests: 12, setGuests: () => {} });

/** Sits in the layout, so the party size picked on the Beds page is still there on the Contact page. */
export function GuestsProvider({ children }: { children: React.ReactNode }) {
  const [guests, setGuests] = useState(12);
  return <Guests value={{ guests, setGuests }}>{children}</Guests>;
}

export const useGuests = () => useContext(Guests);
