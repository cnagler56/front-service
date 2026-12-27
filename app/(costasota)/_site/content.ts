/** One photo. `file` is a name in public/costasota (tour photos are in its tour folder), or "u-..." for one an owner added. `ratio` is width over height. */
export type Shot = { file: string; alt: string; ratio: number };
type Item = { name: string; text: string };

/** Everything owners can edit from the admin page, one part per page of the site. */
export type Content = {
  home: { day: Shot; night: Shot; intro: string; bay: Shot; bayTitle: string; bayText: string; driveTitle: string; driveText: string };
  photos: { title: string; video: string; groups: { room: string; shots: Shot[] }[] };
  club: { title: string; lead: string; courts: string; pool: string; details: Item[]; button: string; link: string; note: string };
  todo: {
    title: string;
    featured: { name: string; lead: string; details: Item[]; button: string; link: string; video: string };
    groups: { far: string; things: Item[] }[];
    note: string;
  };
  beds: { title: string; note: string };
  reviews: { title: string; list: { text: string; who: string; when: string }[] };
  contact: { title: string; email: string; hosts: string; address: string; instagram: string; facebook: string };
};
export type Part = keyof Content;

/** How each part is laid out in the editor. Saving checks what was typed against the same list. */
export type Field = { key: string; label: string; hint?: string } & (
  | { kind: "line" | "text" | "link" | "email" | "video"; optional?: true }
  | { kind: "photo" }
  | { kind: "photos" }
  | { kind: "group"; fields: Field[] }
  | { kind: "list"; one: string; fields: Field[] }
);
const item = (name: string): Field[] => [{ key: "name", label: name, kind: "line" }, { key: "text", label: "Description", kind: "text" }];

export const PARTS: { key: Part; label: string; fields: Field[] }[] = [
  {
    key: "home", label: "Opening page", fields: [
      { key: "day", label: "Big photo, daytime", kind: "photo", hint: "The day and night photos sit exactly on top of each other, so change them as a pair, taken from the same spot." },
      { key: "night", label: "Big photo, night", kind: "photo" },
      { key: "intro", label: "Sentence under the big photo", kind: "text" },
      { key: "bay", label: "View from the air", kind: "photo" },
      { key: "bayTitle", label: "Heading by the view from the air", kind: "line" },
      { key: "bayText", label: "Text by the view from the air", kind: "text", hint: "The first mention of the club links to its website." },
      { key: "driveTitle", label: "Heading by the map", kind: "line" },
      { key: "driveText", label: "Text by the map", kind: "text" },
    ],
  },
  {
    key: "photos", label: "Photos", fields: [
      { key: "title", label: "Page heading", kind: "line" },
      { key: "video", label: "YouTube link for the video", kind: "video", optional: true, hint: "Leave it empty to show no video." },
      { key: "groups", label: "Rooms", kind: "list", one: "room", fields: [
        { key: "room", label: "Room name", kind: "line" },
        { key: "shots", label: "Photos", kind: "photos" },
      ] },
    ],
  },
  {
    key: "todo", label: "Things to do", fields: [
      { key: "title", label: "Page heading", kind: "line" },
      { key: "featured", label: "Featured place", kind: "group", hint: "The zip line drawing stays the same whatever you write here.", fields: [
        { key: "name", label: "Name", kind: "line" },
        { key: "lead", label: "Introduction", kind: "text" },
        { key: "details", label: "Details", kind: "list", one: "detail", fields: item("Heading") },
        { key: "button", label: "Button text", kind: "line" },
        { key: "link", label: "Button link", kind: "link" },
        { key: "video", label: "YouTube link for the video", kind: "video", optional: true, hint: "An upright one, like a YouTube Short, fits best. Leave it empty to show no video." },
      ] },
      { key: "groups", label: "Everything else, by distance", kind: "list", one: "distance", fields: [
        { key: "far", label: "How far", kind: "line" },
        { key: "things", label: "Places", kind: "list", one: "place", fields: item("Name") },
      ] },
      { key: "note", label: "Note at the bottom", kind: "text", optional: true },
    ],
  },
  {
    key: "club", label: "The club", fields: [
      { key: "title", label: "Page heading", kind: "line" },
      { key: "lead", label: "Introduction", kind: "text" },
      { key: "courts", label: "YouTube link for the big upright video", kind: "video", optional: true, hint: "An upright one, like a YouTube Short, fits best. Leave it empty to show no video." },
      { key: "pool", label: "YouTube link for the smaller wide video", kind: "video", optional: true, hint: "Leave it empty to show no video." },
      { key: "details", label: "Details", kind: "list", one: "detail", fields: item("Heading") },
      { key: "button", label: "Button text", kind: "line" },
      { key: "link", label: "Button link", kind: "link" },
      { key: "note", label: "Note at the bottom", kind: "text", optional: true },
    ],
  },
  {
    key: "reviews", label: "Reviews", fields: [
      { key: "title", label: "Page heading", kind: "line" },
      { key: "list", label: "Reviews", kind: "list", one: "review", hint: "The first one is shown largest.", fields: [
        { key: "text", label: "What they said", kind: "text" },
        { key: "who", label: "Who", kind: "line" },
        { key: "when", label: "When", kind: "line" },
      ] },
    ],
  },
  {
    key: "beds", label: "Beds", fields: [
      { key: "title", label: "Page heading", kind: "line" },
      { key: "note", label: "Note under the bed plan", kind: "text" },
    ],
  },
  {
    key: "contact", label: "Contact and footer", fields: [
      { key: "title", label: "Contact page heading", kind: "line" },
      { key: "email", label: "Email address guests write to", kind: "email" },
      { key: "hosts", label: "Owners\u2019 names", kind: "text" },
      { key: "address", label: "Address", kind: "text" },
      { key: "instagram", label: "Instagram link", kind: "link", optional: true },
      { key: "facebook", label: "Facebook link", kind: "link", optional: true },
    ],
  },
];

/** What each part says until an owner changes it. */
export const START: Content = {
  home: {
    day: { file: "house-day", alt: "The two-story house on its hillside, with a long deck and an infinity pool along the front", ratio: 2.07 },
    night: { file: "house-night", alt: "The same view of the house after dark, with its lights on", ratio: 2.07 },
    bay: { file: "bay", alt: "Aerial view of the house on its hillside, with green hills running down to the bay at Playas del Coco", ratio: 1.78 },
    intro: "A house for seventeen in the hills above Playas del Coco, Costa Rica, with a pool off the deck and a pickleball court right below it.",
    bayTitle: "That\u2019s the house, bottom right. The bay is Playas del Coco.",
    bayText: "Villa Costa Sota sits inside Coco Bay Estates, a gated community in Guanacaste. Staying here also gets you into the estate\u2019s club, which has a gym, a second pool with a slide, tennis and pickleball courts, and a restaurant.",
    driveTitle: "Seventeen miles from the airport",
    driveText: "Fly into Liberia (LIR). From there it\u2019s 30 to 40 minutes on two paved roads: Route 21 south, then Route 151 west until you reach Playas del Coco. The house is about five minutes from the beach in town.",
  },
  photos: {
    title: "Have a look around",
    video: "https://www.youtube.com/watch?v=nYndObQtM-c",
    groups: [
      {
        room: "Outside",
        shots: [
          { file: "pool-sunset", alt: "The infinity pool at sunset, looking over the hills to the bay", ratio: 1.78 },
          { file: "pool-deck", alt: "Covered deck with sofas beside the infinity pool", ratio: 1.5 },
          { file: "deck-loungers", alt: "The long deck, with loungers along the rail and a cornhole set", ratio: 1.5 },
          { file: "court", alt: "Blue and green pickleball court with the bay behind it", ratio: 1.5 },
          { file: "outdoor-table", alt: "Round outdoor table next to the grill", ratio: 1.5 },
          { file: "grill", alt: "Outdoor kitchen with a gas grill, drinks fridge and sink", ratio: 1.5 },
          { file: "patio-sofas", alt: "Sofas and armchairs under the deck roof", ratio: 1.5 },
          { file: "hillside-dusk", alt: "The house and its lit court on the hillside at dusk", ratio: 1.78 },
          { file: "court-night", alt: "The house at night, with the court lights on below the pool", ratio: 1.78 },
        ],
      },
      {
        room: "Living and kitchen",
        shots: [
          { file: "great-room", alt: "Two-story great room with the long dining table and doors open to the deck", ratio: 1.5 },
          { file: "living-view", alt: "Living room sofas facing the TV, with the deck and hills outside", ratio: 1.5 },
          { file: "kitchen", alt: "Kitchen with wood cabinets and an island with four stools", ratio: 1.5 },
          { file: "dining", alt: "Live-edge wood dining table under tall windows", ratio: 1.5 },
          { file: "stairs", alt: "Stairwell lined with stacked stone", ratio: 1.5 },
          { file: "kitchen-island", alt: "Kitchen island, double wall oven and range", ratio: 1.5 },
          { file: "dining-deck", alt: "Dining table beside the glass doors to the deck", ratio: 1.5 },
          { file: "living-tv", alt: "Living room with a wood media wall and coffee table", ratio: 1.5 },
          { file: "front-door", alt: "Front door open to the living room, with the bay visible straight through", ratio: 1.25 },
          { file: "landing", alt: "Upstairs landing with a wall of glass facing the bay", ratio: 1.5 },
          { file: "office", alt: "Office with a desk at the window, a sofa and a TV", ratio: 1.5 },
        ],
      },
      {
        room: "Bedrooms",
        shots: [
          { file: "king-balcony", alt: "King bedroom with a bird-of-paradise painting and a view of the bay", ratio: 1.5 },
          { file: "king-pool", alt: "King bedroom that opens onto the pool deck", ratio: 1.5 },
          { file: "king-corner", alt: "King bedroom with glass doors facing the bay", ratio: 1.5 },
          { file: "king-wardrobe", alt: "King bedroom with a full wall of wood wardrobes", ratio: 1.5 },
          { file: "king-garden", alt: "King bedroom with a bench at the foot of the bed", ratio: 1.5 },
          { file: "bunks-stairs", alt: "Bunk room with twin beds built above queen beds, reached by wood steps", ratio: 1.5 },
          { file: "bunks-row", alt: "The row of three queen beds in the bunk room, with twins above", ratio: 1.5 },
          { file: "king-pool-bed", alt: "King bed with blue pillows under a leaf painting", ratio: 1.5 },
          { file: "king-balcony-bed", alt: "King bed under the bird-of-paradise painting", ratio: 1.5 },
        ],
      },
      {
        room: "Bathrooms",
        shots: [
          { file: "bath-shower-view", alt: "Bathroom with a large glass shower and a view of the water in the mirror", ratio: 1.5 },
          { file: "bath-pebble", alt: "Bathroom with two sinks and a walk-in shower with a pebble floor", ratio: 1.5 },
          { file: "bath-glass", alt: "Bathroom with a long vanity and a glass shower", ratio: 1.5 },
          { file: "bath-mirror", alt: "Two sinks under a wide mirror, with shelves of towels", ratio: 1.5 },
          { file: "bath-tub", alt: "Bathroom with a bathtub and shower", ratio: 1.5 },
        ],
      },
    ],
  },
  // Facts are from theclubatcocobay.com (checked December 2026). The club access and restaurant are from costasota.com.
  // The videos belong to other people. They're for the pilot, until the owners have their own.
  club: {
    title: "Your stay comes with a club",
    lead: "Coco Bay Estates has its own club, and staying at Villa Costa Sota gets you in. Swim, work out, or find someone new to beat at pickleball. There\u2019s a restaurant there too.",
    courts: "https://www.youtube.com/shorts/M06nJmU94-E",
    pool: "https://www.youtube.com/watch?v=SvwJzL_Ygkg",
    details: [
      { name: "The pool", text: "A big tropical pool with a waterslide, waterfalls and a jumping wall, plus a separate baby pool. It\u2019s open from 7:15 to 6. There are no lifeguards." },
      { name: "The courts", text: "Two for tennis and four for pickleball, all with lights. Pickleball open play is 7:30 to 9:30 on Monday and Wednesday mornings, and 4 to 6 on Friday and Sunday afternoons." },
      { name: "The gym", text: "Treadmills, bikes, an elliptical, machines and free weights, looking out over the pool. It\u2019s open from 6 in the morning to 9 at night." },
      { name: "Lessons and lockers", text: "There\u2019s a tennis pro and a personal trainer. Call the club at +506 2670-0048 to set something up. The locker rooms have showers." },
    ],
    button: "Visit the club\u2019s website",
    link: "https://www.theclubatcocobay.com/",
    note: "Hours are from the club\u2019s website, December 2026. Check with them before you plan around one.",
  },
  // Facts are from the park's own site and published guides (checked December 2026), not yet from the owners.
  todo: {
    title: "If you ever leave the pool",
    featured: {
      name: "Diamante Eco Adventure Park",
      lead: "Fly nearly a mile, face first, with the Pacific in front of you. Then walk through the animal sanctuary and finish in a hammock on the beach. The park is above Playa Matapalo, 20 to 30 minutes from Coco.",
      details: [
        { name: "The zip lines", text: "The long one is called Superman, because you ride it lying flat. Some of the lines run in pairs, so two of you can go side by side." },
        { name: "The animals", text: "Sloths, monkeys, toucans, crocodiles, butterflies, and big cats including pumas and jaguars." },
        { name: "The beach", text: "Hammocks and hanging chairs by the water, plus kayaks and paddleboards." },
        { name: "What it costs", text: "The Adventure Pass covers the zip lines, the animals, the beach and a buffet lunch. It\u2019s $125, or $98 for ages 5 to 10. The animal sanctuary alone is $45, or $38 for kids. Those are December 2026 prices." },
        { name: "Before you go", text: "It\u2019s open every day from 8:30 to 4:30. Book ahead. Zip liners have to be at least 5, and there are weight limits, so check those for smaller kids." },
      ],
      button: "See passes and book",
      link: "https://www.diamanteecoadventurepark.com/",
      video: "https://www.youtube.com/shorts/cGdIFjoGffM", // on the park's own channel
    },
    groups: [
      {
        far: "5 minutes",
        things: [
          { name: "Playas del Coco", text: "The beach town at the bottom of the hill. The water is sheltered and calm, and there are dive shops, restaurants, souvenir stalls and plenty of bars." },
          { name: "Groceries", text: "There are several supermarkets in town, including an Auto Mercado, so you can stock the kitchen on the way in." },
        ],
      },
      {
        far: "10 to 15 minutes",
        things: [
          { name: "Playa Ocotal", text: "The next beach to the west, on a small cove." },
          { name: "Playa Hermosa", text: "The next beach town to the north." },
          { name: "Playa Penca", text: "A snorkeling beach between Coco and Hermosa. The road in is rough, so take a 4x4." },
        ],
      },
      {
        far: "By boat",
        things: [
          { name: "Catalina Islands", text: "Dive boats go out from Coco. Giant manta rays pass through from about November to May." },
          { name: "Witch’s Rock and Ollie’s Point", text: "Two famous surf breaks, up to an hour away by boat." },
          { name: "Sunset sail", text: "Sailing and snorkeling trips leave from Coco in the afternoon." },
        ],
      },
      {
        far: "Over an hour",
        things: [
          { name: "Rincón de la Vieja", text: "A volcano park with bubbling mud pots on a two-and-a-half-mile loop trail. It’s about an hour and a half away, and closed on Mondays." },
          { name: "Playa Grande", text: "Leatherback turtles nest here at night from about October to February. You can only go with a guide, so book ahead, and some nights no turtles come." },
          { name: "Tamarindo", text: "A bigger, busier surf town, a little over an hour down the coast." },
        ],
      },
    ],
    note: "Drive times are rough. Seasons and opening days change, so check before you set out.",
  },
  beds: {
    title: "Ten beds, seventeen pillows",
    note: "Beds are drawn to scale. There are five full bathrooms, plus a half bath and an outdoor shower, and one of the bedrooms is handicap accessible.",
  },
  // Word for word from the reviews page on costasota.com.
  reviews: {
    title: "From people who stayed",
    list: [
      { text: "Costa Sota took our vacation to the next level. This rental was truly spectacular and we especially loved the pickleball court!", who: "Josh Wong", when: "November 2024" },
      { text: "Thank you for the use of such a gorgeous home - very well stocked with necessities and so so comfortable. Will be back!", who: "Charleen", when: "February 2025" },
      { text: "The hosts here are amazing! We loved this rental and it was perfect for us and our kids.", who: "Alli Englesma", when: "February 2025" },
    ],
  },
  contact: {
    title: "When are you thinking?",
    email: "info.costasota@gmail.com",
    hosts: "Scott & Sue Vickerman\nScott & Jean Nagel",
    address: "Coco Bay Estates, Lot 31\nCoco, Guanacaste, Costa Rica",
    instagram: "https://www.instagram.com/costasota31/",
    facebook: "https://www.facebook.com/profile.php?id=61554806332099",
  },
};

export const youtubeId = (link: string) => link.match(/(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/)([\w-]{11})/)?.[1];

/** A web address people can safely be sent to. */
const isLink = (s: string) => { try { return /^https?:$/.test(new URL(s).protocol); } catch { return false; } };

function checkShot(s: Partial<Shot> | null | undefined): Shot {
  if (typeof s?.file !== "string" || !/^[a-z0-9-]{1,60}$/.test(s.file)) throw new Error("One of the photos didn\u2019t upload right. Remove it and add it again.");
  return { file: s.file, alt: String(s.alt ?? "").trim().slice(0, 200), ratio: Math.min(2.4, Math.max(0.6, Number(s.ratio) || 1.5)) };
}

type Values = Record<string, unknown>;
/** Tidies what was typed and keeps only what the form asks for. Throws a sentence for the owner if something's off. */
export function check(fields: Field[], value: unknown): Values {
  const from = (value && typeof value === "object" ? value : {}) as Values;
  return Object.fromEntries(fields.map((f) => {
    const v = from[f.key];
    if (f.kind === "group") return [f.key, check(f.fields, v)];
    if (f.kind === "list") return [f.key, (Array.isArray(v) ? v : []).slice(0, 100).map((one) => check(f.fields, one))];
    if (f.kind === "photo") return [f.key, checkShot(v as Shot)];
    if (f.kind === "photos") return [f.key, (Array.isArray(v) ? v : []).slice(0, 200).map(checkShot)];
    const s = String(v ?? "").trim().slice(0, 3000);
    if (!s && !f.optional) throw new Error(`\u201c${f.label}\u201d can\u2019t be empty.`);
    if (s && f.kind === "link" && !isLink(s)) throw new Error(`\u201c${f.label}\u201d needs a full web address, starting with https://`);
    if (s && f.kind === "video" && !youtubeId(s)) throw new Error("That doesn\u2019t look like a YouTube link.");
    if (s && f.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw new Error("That doesn\u2019t look like an email address.");
    return [f.key, s];
  }));
}
