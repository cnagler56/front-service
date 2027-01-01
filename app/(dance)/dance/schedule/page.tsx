import type { Metadata } from "next";
import Timetable from "../../_site/Timetable";

export const metadata: Metadata = { title: "Schedule" };

export default function SchedulePage() {
  return <><h1>Schedule</h1><Timetable /></>;
}
