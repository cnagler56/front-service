"use client";

import { useSyncExternalStore } from "react";
import { ROLE_COOKIE } from "./pages";

const subscribe = () => () => {};
const hasOwnerRole = () => document.cookie.split("; ").includes(`${ROLE_COOKIE}=owner`);

/** Only decides what to show. The server does its own check before it gives or changes anything. */
export const useOwnerRole = () => useSyncExternalStore(subscribe, hasOwnerRole, () => false);
