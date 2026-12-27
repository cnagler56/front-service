import { BASE } from "./pages";
import { getPhoneKey, isPhoneOn, turnPhoneOff, turnPhoneOn } from "./phoneActions";

/** The alerts side of this phone or browser. */
const canAlert = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
const isApple = () => /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const helper = () => navigator.serviceWorker.getRegistration(`${BASE}/`).then((r) => (r?.scope === new URL(`${BASE}/`, location.href).href ? r : undefined));

export type PhoneState = "on" | "off" | "blocked" | "needs-app" | "cannot";
export async function phoneState(): Promise<PhoneState> {
  if (!canAlert()) return isApple() ? "needs-app" : "cannot";
  if (Notification.permission === "denied") return "blocked";
  const now = await (await helper())?.pushManager.getSubscription();
  return now && (await isPhoneOn(now.endpoint)) ? "on" : "off";
}

/** Has to run straight from a tap, or the phone won't ask. Null when it worked. */
export async function startAlerts(): Promise<string | null> {
  if ((await Notification.requestPermission()) !== "granted") return "Your phone didn\u2019t allow alerts. You can allow them for Costa Sota in its settings.";
  const got = await getPhoneKey();
  if ("error" in got) return got.error;
  const reg = await navigator.serviceWorker.register(`${BASE}/sw.js`);
  const worker = reg.installing ?? reg.waiting;
  if (!reg.active && worker) await new Promise<void>((ready) => worker.addEventListener("statechange", () => { if (worker.state === "activated") ready(); }));
  const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: got.key }).catch(async () => {
    await (await reg.pushManager.getSubscription())?.unsubscribe(); // left over from an older key
    return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: got.key });
  });
  const { keys } = sub.toJSON();
  const saved = await turnPhoneOn({ endpoint: sub.endpoint, p256dh: keys?.p256dh ?? "", auth: keys?.auth ?? "" });
  return "error" in saved ? saved.error : null;
}

export async function stopAlerts() {
  if (!canAlert()) return;
  const now = await (await helper())?.pushManager.getSubscription();
  if (!now) return;
  await turnPhoneOff(now.endpoint);
  await now.unsubscribe();
}
