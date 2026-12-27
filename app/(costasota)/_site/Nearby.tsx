/**
 * Things to do, grouped by how far they are. Facts are from published guides (checked December 2026),
 * not yet from the owners; swap in their own favorites when they send them.
 */
const NEARBY = [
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
];

/** Everything but Diamante, which has its own section above. */
export default function Nearby() {
  return (
    <section className="nearby" id="nearby">
      {NEARBY.map((group) => (
        <div key={group.far} className="nearby-group">
          <h2>{group.far}</h2>
          <dl>
            {group.things.map((t) => (
              <div key={t.name}>
                <dt>{t.name}</dt>
                <dd>{t.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
      <p className="nearby-note">Drive times are rough. Seasons and opening days change, so check before you set out.</p>
    </section>
  );
}
