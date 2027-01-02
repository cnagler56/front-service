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
  n(SAT, "Athletic Center", "14:15", "Spirit Program Game Day Live finalists announced", "Division IA Spirit Program Game Day Live", "Open Spirit Program Game Day Live"),
  n(SUN, "Athletic Center", "12:00", "World Cup dance awards", "World Cup Dance Game Day", "World Cup Team Jazz", "World Cup Team Hip Hop", "World Cup Team Pom"),
  n(SUN, "Athletic Center", "14:15", "World Cup Spirit Program Game Day awards", "World Cup Spirit Program Game Day"),
  n(SUN, "Field House", "18:30", "Open dance awards", "Open Pom", "Open Hip Hop"),
  n(SUN, "Field House", "19:00", "Division II awards: hip hop and jazz", "Division II Hip Hop", "Division II Jazz"),
];

const GD = (level: string) => `${level} Game Day`;
const [AGA, SCA, COA] = ["All Girl Division IA", "Small Coed Division IA", "Coed Division IA"];
const [AG1, SC1, CO1] = ["All Girl Division I", "Small Coed Division I", "Coed Division I"];
const [OAG, OSC, OCO] = ["Open All Girl", "Open Small Coed", "Open Coed"];

/** Cheer only. Spirit program announcements are in the list above and show up in both. */
export const CHEER_NOTICES: Notice[] = [
  n(FRI, "Arena South", "13:00", `${GD(AGA)} finalists announced`, GD(AGA)),
  n(FRI, "Arena South", "13:10", `${GD(SCA)} finalists announced`, GD(SCA)),
  n(FRI, "Arena South", "13:20", `${GD(COA)} finalists announced`, GD(COA)),
  n(FRI, "Arena South", "19:00", `${GD(AGA)} awards`, GD(AGA)),
  n(FRI, "Arena South", "19:20", `${GD(SCA)} awards`, GD(SCA)),
  n(FRI, "Arena South", "19:40", `${GD(COA)} awards`, GD(COA)),
  n(FRI, "Arena North", "11:20", `${GD(SC1)} finalists announced`, GD(SC1)),
  n(FRI, "Arena North", "12:00", `${GD(OCO)} finalists announced`, GD(OCO)),
  n(FRI, "Arena North", "12:15", `${GD(OAG)} finalists announced`, GD(OAG)),
  n(FRI, "Arena North", "16:30", `${GD(OSC)} finalists announced`, GD(OSC)),
  n(FRI, "Arena North", "18:00", `${GD(CO1)} finalists announced`, GD(CO1)),
  n(FRI, "Arena North", "18:15", `${GD(AG1)} finalists announced`, GD(AG1)),
  n(FRI, "Field House", "21:15", "Group Stunt and Partner Stunt awards", "Group Stunt", "Partner Stunt"),
  n(SAT, "Arena South", "12:30", `${COA} finalists announced`, COA),
  n(SAT, "Arena South", "13:40", `${AGA} finalists announced`, AGA),
  n(SAT, "Arena South", "13:50", `${SCA} finalists announced`, SCA),
  n(SAT, "Arena South", "18:00", "Mascot awards", "Open Mascot", "Division IA Mascot"),
  n(SAT, "Arena North", "12:45", `${SC1} and ${OAG} finalists announced`, SC1, OAG),
  n(SAT, "Arena North", "13:45", `${OCO} and ${CO1} finalists announced`, OCO, CO1),
  n(SAT, "Arena North", "18:30", `${OSC} finalists announced`, OSC),
  n(SAT, "Arena North", "19:00", `${AG1} finalists announced`, AG1),
  n(SAT, "Athletic Center", "14:15", "College Pep Band finalists announced", "College Pep Band"),
  n(SAT, "Athletic Center", "16:30", `${GD(SC1)} awards`, GD(SC1)),
  n(SAT, "Athletic Center", "16:45", `${GD(OCO)} awards`, GD(OCO)),
  n(SAT, "Athletic Center", "17:00", `${GD(OAG)} awards`, GD(OAG)),
  n(SAT, "Athletic Center", "20:30", `${GD(OSC)} awards`, GD(OSC)),
  n(SAT, "Athletic Center", "20:45", `${GD(CO1)} awards`, GD(CO1)),
  n(SAT, "Athletic Center", "21:00", `${GD(AG1)} awards`, GD(AG1)),
  // the order prints "11:00pm" and "11:45pm" for these, between morning times
  n(SUN, "Field House", "11:00", `${OAG} awards`, OAG),
  n(SUN, "Field House", "11:15", `${SC1} awards`, SC1),
  n(SUN, "Field House", "11:45", `${OCO} and ${CO1} awards`, OCO, CO1),
  n(SUN, "Field House", "14:45", `${OSC} awards`, OSC),
  n(SUN, "Field House", "15:00", `${AG1} awards`, AG1),
  n(SUN, "Arena South", "20:45", `${SCA} awards`, SCA),
  n(SUN, "Arena South", "21:00", `${AGA} awards`, AGA),
  n(SUN, "Arena South", "21:15", `${COA} awards`, COA),
  n(SUN, "Athletic Center", "17:00", "World Cup Game Day and Elite All Girl awards", "World Cup All Girl Game Day", "World Cup Small Coed Game Day", "World Cup Large Coed Game Day", "World Cup Elite All Girl"),
  n(SUN, "Athletic Center", "19:15", "World Cup team cheer awards", "World Cup Premier All Girl", "World Cup Premier Small Coed", "World Cup Premier Large Coed"),
];
