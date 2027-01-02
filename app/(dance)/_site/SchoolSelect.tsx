import { useEffect, useId, useRef, useState } from "react";
import { findSchools } from "./findSchools";
import { school, type School } from "./schedule";
import { STATES } from "./states";
import { useSport } from "./store";

/** Type part of a school's name and choose it from the matches. */
export default function SchoolSelect({ label, value, onChange }: { label: string; value: string; onChange: (id: string) => void }) {
  const id = useId();
  const { sport } = useSport();
  const input = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState("");
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const text = school.get(value)?.name ?? typed;
  const found = open && !value ? findSchools(typed, sport) : [];

  useEffect(() => { input.current?.setCustomValidity(value || !typed ? "" : "Choose your school from the list."); }, [value, typed]);
  useEffect(() => { if (open) document.getElementById(`${id}-${at}`)?.scrollIntoView({ block: "nearest" }); }, [open, at, id]);

  const type = (v: string) => { setTyped(v); setAt(0); setOpen(true); if (value) onChange(""); };
  const pick = (s: School) => { setTyped(""); setOpen(false); onChange(s.id); };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!found.length) return;
    if (e.key === "ArrowDown") setAt((at + 1) % found.length);
    else if (e.key === "ArrowUp") setAt((at - 1 + found.length) % found.length);
    else if (e.key === "Enter") pick(found[at]);
    else if (e.key === "Escape") setOpen(false);
    else return;
    e.preventDefault();
  };

  return (
    <div className="field field-wide school">
      <label htmlFor={id}>{label}</label>
      <input
        ref={input} id={id} required value={text} placeholder="Start typing a school" autoComplete="off" autoCorrect="off" spellCheck={false}
        role="combobox" aria-autocomplete="list" aria-expanded={found.length > 0} aria-controls={`${id}-list`}
        aria-activedescendant={found.length ? `${id}-${at}` : undefined}
        onChange={(e) => type(e.target.value)} onFocus={(e) => { setOpen(true); e.target.select(); }} onBlur={() => setOpen(false)} onKeyDown={onKeyDown}
      />
      {/* keeps the focus in the box, so a tap or a scroll here doesn't close the list first */}
      <ul id={`${id}-list`} role="listbox" aria-label={label} hidden={!found.length} onMouseDown={(e) => e.preventDefault()}>
        {found.map((s, i) => (
          <li key={s.id} id={`${id}-${i}`} role="option" aria-selected={i === at} onClick={() => pick(s)}>{s.name}<small>{STATES[s.state]}</small></li>
        ))}
      </ul>
      <p role="status" className="school-none">{open && !value && typed.trim() && !found.length ? `No ${sport} team by that name is competing. Check the spelling.` : ""}</p>
    </div>
  );
}
