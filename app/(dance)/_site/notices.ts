/** Announcements and awards printed in the official order. Times are Orlando time. */
export type Notice = { day: string; floor: string; time: string; text: string; divisions: string[] };

const [FRI, SAT, SUN] = ["2027-01-15", "2027-01-16", "2027-01-17"];
const n = (day: string, floor: string, time: string, text: string, ...divisions: string[]): Notice => ({ day, floor, time, text, divisions });

export const NOTICES: Notice[] = [
  n(FRI, "Field House", "12:10", "Division I Jazz semifinalists announced", "Division I Jazz"),
  n(FRI, "Field House", "14:50", "Division I Dance Game Day finalists announced", "Division I Dance Game Day"),
  n(FRI, "Field House", "15:10", "Open Dance Game Day finalists announced", "Open Dance Game Day"),
  n(FRI, "Field House", "17:30", "Division II Pom finalists announced", "Division II Pom"),
  n(FRI, "Field House", "18:00", "Open Jazz finalists announced", "Open Jazz"),
  n(FRI, "Athletic Center", "11:30", "Division IA Dance Game Day finalists announced", "Division IA Dance Game Day"),
  n(FRI, "Athletic Center", "14:45", "Spirit Program Game Day finalists announced", "Division IA Spirit Program Game Day", "Open Spirit Program Game Day"),
  n(FRI, "Athletic Center", "17:15", "Spirit Program Game Day awards", "Division IA Spirit Program Game Day", "Open Spirit Program Game Day"),
  n(FRI, "Athletic Center", "19:45", "Division IA Dance Game Day awards", "Division IA Dance Game Day"),
  n(FRI, "Athletic Center", "20:00", "Division I Dance Game Day awards", "Division I Dance Game Day"),
  n(FRI, "Athletic Center", "20:15", "Open Dance Game Day awards", "Open Dance Game Day"),
  n(FRI, "Arena South", "16:45", "Division IA Jazz semifinalists announced", "Division IA Jazz"),
  n(SAT, "Field House", "09:45", "Open Pom and Division II Hip Hop finalists announced", "Open Pom", "Division II Hip Hop"),
  n(SAT, "Field House", "13:10", "Division I Hip Hop finalists announced", "Division I Hip Hop"),
  n(SAT, "Field House", "13:20", "Division IA Pom finalists announced", "Division IA Pom"),
  n(SAT, "Field House", "16:30", "Open Hip Hop finalists announced", "Open Hip Hop"),
  n(SAT, "Field House", "17:45", "Division I Jazz finalists announced", "Division I Jazz"),
  n(SAT, "Field House", "21:00", "Division II Jazz finalists announced", "Division II Jazz"),
  n(SAT, "Field House", "21:15", "Division I Pom finalists announced", "Division I Pom"),
  n(SAT, "Arena South", "18:30", "Division IA Jazz finalists announced", "Division IA Jazz"),
  n(SAT, "Arena South", "21:45", "Open Jazz awards", "Open Jazz"),
  n(SAT, "Arena South", "22:00", "Division II Pom awards", "Division II Pom"),
  n(SAT, "Arena South", "22:15", "Division IA Hip Hop finalists announced", "Division IA Hip Hop"),
  n(SUN, "Arena South", "15:15", "Division I awards: hip hop, jazz and pom", "Division I Hip Hop", "Division I Jazz", "Division I Pom"),
  n(SUN, "Arena South", "16:00", "Division IA awards: jazz, pom and hip hop", "Division IA Jazz", "Division IA Pom", "Division IA Hip Hop"),
  n(SUN, "Athletic Center", "12:00", "World Cup dance awards", "World Cup Dance Game Day", "World Cup Team Jazz", "World Cup Team Hip Hop", "World Cup Team Pom"),
  n(SUN, "Athletic Center", "14:15", "World Cup Spirit Program Game Day awards", "World Cup Spirit Program Game Day"),
  n(SUN, "Field House", "18:30", "Open dance awards", "Open Pom", "Open Hip Hop"),
  n(SUN, "Field House", "19:00", "Division II awards: hip hop and jazz", "Division II Hip Hop", "Division II Jazz"),
];
