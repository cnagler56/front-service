"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PARTS, type Content, type Field, type Part, type Shot } from "./content";
import { savePart } from "./ownerActions";
import { MEDIA } from "./pages";
import { photo } from "./photo";
import { at } from "./tour";
import { upload } from "./upload";

type Values = Record<string, unknown>;
const swap = <T,>(list: T[], a: number, b: number) => list.map((v, i) => (i === a ? list[b] : i === b ? list[a] : v));
const without = <T,>(list: T[], at: number) => list.filter((_, i) => i !== at);
const blank = (fields: Field[]): Values =>
  Object.fromEntries(fields.map((f) => [f.key, f.kind === "list" || f.kind === "photos" ? [] : f.kind === "group" ? blank(f.fields) : ""]));

function Buttons({ i, count, onMove, onRemove, what, across }: { i: number; count: number; onMove: (to: number) => void; onRemove: () => void; what: string; across?: boolean }) {
  return (
    <div className="edit-buttons">
      <button type="button" disabled={i === 0} onClick={() => onMove(i - 1)} aria-label={`Move ${what} earlier`}>{across ? "Earlier" : "Move up"}</button>
      <button type="button" disabled={i === count - 1} onClick={() => onMove(i + 1)} aria-label={`Move ${what} later`}>{across ? "Later" : "Move down"}</button>
      <button type="button" onClick={onRemove} aria-label={`Remove ${what}`}>Remove</button>
    </div>
  );
}

function Photos({ shots, onChange }: { shots: Shot[]; onChange: (change: (now: Shot[]) => Shot[]) => void }) {
  const picker = useRef<HTMLInputElement>(null);
  const [left, setLeft] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);

  const add = async (files: File[]) => {
    setErrors([]);
    setLeft(files.length);
    for (const file of files) { // one at a time, so a phone doesn't run out of memory
      try {
        const shot = await upload(file, MEDIA, [800, 1600]);
        onChange((now) => [...now, shot]);
      } catch (e) {
        setErrors((all) => [...all, e instanceof Error ? e.message : "That photo didn\u2019t upload."]);
      }
      setLeft((n) => n - 1);
    }
  };

  return (
    <>
      <ul className="edit-photos">
        {shots.map((s, i) => (
          <li key={s.file}>
            {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files; keeps Vercel image billing at zero */}
            <img src={at(s, 800)} alt="" loading="lazy" />
            <label>Caption
              <input value={s.alt} maxLength={200} onChange={(e) => onChange((now) => now.map((x) => (x.file === s.file ? { ...x, alt: e.target.value } : x)))} />
            </label>
            <Buttons across i={i} count={shots.length} what={s.alt || `photo ${i + 1}`} onMove={(to) => onChange((now) => swap(now, i, to))} onRemove={() => onChange((now) => without(now, i))} />
          </li>
        ))}
      </ul>
      <input ref={picker} type="file" accept="image/*" multiple hidden
        onChange={(e) => { void add([...(e.target.files ?? [])]); e.target.value = ""; }} />
      <button type="button" className="edit-add" disabled={left > 0} onClick={() => picker.current?.click()}>
        {left > 0 ? `Adding photos, ${left} to go` : "Add photos"}
      </button>
      {errors.map((e) => <p key={e} role="alert" className="edit-error">{e}</p>)}
    </>
  );
}

function OnePhoto({ label, hint, shot, onChange }: { label: string; hint?: string; shot: Shot; onChange: (shot: Shot) => void }) {
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const replace = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setError("");
    try {
      onChange(await upload(file, MEDIA, [800, 1600, 2400]));
    } catch (e) {
      setError(e instanceof Error ? e.message : "That photo didn\u2019t upload.");
    }
    setBusy(false);
  };

  return (
    <fieldset className="edit-one">
      <legend>{label}</legend>
      {hint && <p className="edit-hint">{hint}</p>}
      {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized files; keeps Vercel image billing at zero */}
      <img src={photo(shot).src} alt="" loading="lazy" />
      <div>
        <label>What&rsquo;s in the photo, for people who can&rsquo;t see it
          <input value={shot.alt} maxLength={200} onChange={(e) => onChange({ ...shot, alt: e.target.value })} />
        </label>
        <input ref={picker} type="file" accept="image/*" hidden aria-label={label}
          onChange={(e) => { void replace(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" disabled={busy} onClick={() => picker.current?.click()}>{busy ? "Adding photo" : "Replace photo"}</button>
        {error && <p role="alert" className="edit-error">{error}</p>}
      </div>
    </fieldset>
  );
}

/** `onChange` takes a function, so a photo that finishes uploading doesn't undo what was typed meanwhile. */
function Fields({ fields, value, onChange }: { fields: Field[]; value: Values; onChange: (change: (now: Values) => Values) => void }) {
  const id = useId();
  return fields.map((f) => {
    const set = (change: (now: unknown) => unknown) => onChange((now) => ({ ...now, [f.key]: change(now[f.key]) }));
    const hint = f.hint && <p className="edit-hint">{f.hint}</p>;
    if (f.kind === "group") {
      return <fieldset key={f.key}><legend>{f.label}</legend>{hint}<Fields fields={f.fields} value={value[f.key] as Values} onChange={(c) => set((now) => c(now as Values))} /></fieldset>;
    }
    if (f.kind === "photo") {
      return <OnePhoto key={f.key} label={f.label} hint={f.hint} shot={value[f.key] as Shot} onChange={(shot) => set(() => shot)} />;
    }
    if (f.kind === "photos") {
      return <Photos key={f.key} shots={value[f.key] as Shot[]} onChange={(c) => set((now) => c(now as Shot[]))} />;
    }
    if (f.kind === "list") {
      const list = value[f.key] as Values[];
      return (
        <fieldset key={f.key}>
          <legend>{f.label}</legend>
          {hint}
          {list.map((one, i) => {
            const first = String(one[f.fields[0].key] || `New ${f.one}`);
            return (
              <div key={i} className="edit-item">
                <Fields fields={f.fields} value={one} onChange={(c) => set((now) => (now as Values[]).map((x, n) => (n === i ? c(x) : x)))} />
                <Buttons i={i} count={list.length} what={first.slice(0, 60)} onMove={(to) => set((now) => swap(now as Values[], i, to))}
                  onRemove={() => set((now) => without(now as Values[], i))} />
              </div>
            );
          })}
          <button type="button" className="edit-add" onClick={() => set((now) => [...(now as Values[]), blank(f.fields)])}>Add a {f.one}</button>
        </fieldset>
      );
    }
    const box = { id: id + f.key, value: String(value[f.key] ?? ""), onChange: (e: { target: { value: string } }) => { const v = e.target.value; set(() => v); } };
    return (
      <div key={f.key} className="edit-field">
        <label htmlFor={id + f.key}>{f.label}</label>
        {f.kind === "text" ? <textarea rows={3} {...box} /> : <input type={f.kind === "email" ? "email" : "text"} {...box} />}
        {hint}
      </div>
    );
  });
}

/** Edits one page of the site. Nothing changes for guests until Save. */
export default function Editor<P extends Part>({ part, content, page }: { part: P; content: Content[P]; page: string }) {
  const [saved, setSaved] = useState(content);
  const [value, setValue] = useState(content);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ error: string } | "saved" | null>(null);
  const changed = JSON.stringify(value) !== JSON.stringify(saved);

  useEffect(() => {
    if (!changed) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [changed]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNote(null);
    const result = await savePart(part, value, saved).catch(() => ({ error: "That didn\u2019t save. Check your connection and try again." }));
    setBusy(false);
    if ("error" in result) return setNote(result);
    setSaved(result.saved);
    setValue(result.saved);
    setNote("saved");
  };

  return (
    <form className="edit" onSubmit={save} noValidate>
      <Fields fields={PARTS.find((p) => p.key === part)!.fields} value={value as Values} onChange={(c) => { setNote(null); setValue((now) => c(now as Values) as Content[P]); }} />
      <div className="edit-bar">
        <button className="is-main" type="submit" disabled={busy || !changed}>{busy ? "Saving" : "Save changes"}</button>
        {changed && !busy && <button type="button" onClick={() => { setValue(saved); setNote(null); }}>Undo changes</button>}
        <p aria-live="polite">
          {note === "saved" && !changed ? <>Saved. <a href={page}>See the page</a></> : note && note !== "saved" ? <span className="edit-error">{note.error}</span> : changed && !busy ? "Not saved yet" : ""}
        </p>
      </div>
    </form>
  );
}
