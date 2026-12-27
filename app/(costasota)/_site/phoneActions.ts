"use server";

import { HOSTS } from "./owners";
import { addPhone, dropPhones, phoneKey, readPhones } from "./phones";
import { whoIsIn } from "./session";
import { canSave } from "./storage";

const failed = (e: unknown) => {
  console.error("Costa Sota phone problem:", e instanceof Error ? e.message : e);
  return { error: "That didn\u2019t work. Try again in a minute." };
};
const host = async () => {
  const name = await whoIsIn();
  return name && HOSTS.includes(name) && canSave() ? name : null;
};
const NOT_YOU = { error: "Log in as one of the hosts to turn on alerts." };

export async function getPhoneKey(): Promise<{ key: string } | { error: string }> {
  if (!(await host())) return NOT_YOU;
  try {
    return { key: await phoneKey() };
  } catch (e) {
    return failed(e);
  }
}

export async function turnPhoneOn(phone: { endpoint: string; p256dh: string; auth: string }): Promise<{ ok: true } | { error: string }> {
  const name = await host();
  if (!name) return NOT_YOU;
  try {
    return (await addPhone(name, phone?.endpoint, phone?.p256dh, phone?.auth)) ? { ok: true } : { error: "This browser\u2019s alerts won\u2019t work here. Try Chrome, or Safari on an iPhone." };
  } catch (e) {
    return failed(e);
  }
}

export async function turnPhoneOff(endpoint: string): Promise<{ ok: true } | { error: string }> {
  const name = await whoIsIn();
  if (!name) return NOT_YOU;
  try {
    await dropPhones((p) => p.owner === name && p.endpoint === endpoint);
    return { ok: true };
  } catch (e) {
    return failed(e);
  }
}

export async function isPhoneOn(endpoint: string): Promise<boolean> {
  const name = await host();
  return !!name && (await readPhones().catch(() => [])).some((p) => p.owner === name && p.endpoint === endpoint);
}
