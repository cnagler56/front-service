import "server-only";

/** Email goes out through Brevo. The address has to be on a domain that's approved in the Brevo account. */
const key = () => process.env.COSTASOTA_BREVO_KEY?.trim();
const from = () => process.env.COSTASOTA_MAIL_FROM || "costasota@just4ag.com";
export const canMail = () => !!key();

export async function sendMail(to: string[], subject: string, text: string, replyTo?: { email: string; name: string }) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key() ?? "", "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ sender: { name: "Villa Costa Sota", email: from() }, to: to.map((email) => ({ email })), subject, textContent: text, ...(replyTo && { replyTo }) }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });
  if (!res.ok) throw new Error(`Brevo answered ${res.status}: ${(await res.text()).slice(0, 300)}`);
}
