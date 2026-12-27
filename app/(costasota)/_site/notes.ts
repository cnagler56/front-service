import "server-only";
import { HOSTS, type Note } from "./owners";
import { changeJson, readJson } from "./storage";

const FILE = "costasota/notes.json";
const forReader = (notes: Note[], reader: string) => notes.filter((n) => n.by === reader || (n.shared && HOSTS.includes(reader)));

/** Only what this person may see: their own notes, and for hosts, the shared ones. */
export const readNotes = async (reader: string) => forReader((await readJson<Note[]>(FILE)) ?? [], reader);
export const changeNotes = async (reader: string, change: (now: Note[]) => Note[]) =>
  forReader(await changeJson<Note[]>(FILE, (now) => change(now ?? [])), reader);
