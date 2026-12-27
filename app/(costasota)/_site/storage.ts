import "server-only";
import { BlobNotFoundError, get, head, put } from "@vercel/blob";

/** Everything owners change on the site is kept in one private Vercel Blob store. */
export const canSave = () => !!(process.env.BLOB_STORE_ID || process.env.BLOB_READ_WRITE_TOKEN);

// Vercel's code tries 10 more times by default, which takes minutes. Give up sooner and let the owner know.
process.env.VERCEL_BLOB_RETRIES ??= "2";
const soon = () => AbortSignal.timeout(10_000);

/** Null when there's no such file yet, or no store. */
export async function readJson<T>(file: string): Promise<T | null> {
  if (!canSave()) return null;
  const found = await get(file, { access: "private", useCache: false, abortSignal: soon() });
  return found?.stream ? new Response(found.stream).json() : null;
}

/** Saves a change. If someone else saved in between, it starts over from their version. */
export async function changeJson<T>(file: string, change: (now: T | null) => T): Promise<T> {
  for (let tries = 1; ; tries++) {
    const ifMatch = await head(file, { abortSignal: soon() }).then((f) => f.etag, (e) => {
      if (e instanceof BlobNotFoundError) return undefined;
      throw e;
    });
    const next = change(ifMatch ? await readJson<T>(file) : null);
    try {
      await put(file, JSON.stringify(next), { access: "private", contentType: "application/json", abortSignal: soon(), ...(ifMatch && { allowOverwrite: true, ifMatch }) });
      return next;
    } catch (e) {
      if (tries === 3 || (e instanceof Error && /abort/i.test(e.name + e.message))) throw e;
    }
  }
}
