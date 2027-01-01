import { SCHOOLS } from "./schedule";
import { STATES } from "./states";

const GROUPS = Object.entries(STATES)
  .map(([id, name]) => ({ name, list: SCHOOLS.filter((s) => s.state === id) }))
  .filter((g) => g.list.length);

/** Every school in one menu, grouped by state. */
export default function SchoolSelect({ label, value, onChange }: { label: string; value: string; onChange: (id: string) => void }) {
  return (
    <label className="field">{label}
      <select required value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Select</option>
        {GROUPS.map((g) => <optgroup key={g.name} label={g.name}>{g.list.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</optgroup>)}
      </select>
    </label>
  );
}
