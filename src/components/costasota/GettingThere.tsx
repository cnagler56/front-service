import { LAND, MAP_VIEW, ROADS, ROUTE } from "./mapPaths";

/** Label spots as a percentage of the map. The house marker is approximate on purpose. */
const PLACES = [
  { name: "Liberia airport", x: 90.9, y: 35.6, side: "above", major: true },
  { name: "Costa Sota", x: 53.76, y: 62.58, side: "below", major: true },
  { name: "Playas del Coco", x: 55.62, y: 56.69, side: "right" },
  { name: "Playa Hermosa", x: 59.86, y: 46.3, side: "right" },
  { name: "Playa Ocotal", x: 49.91, y: 59.68, side: "left" },
];

export default function GettingThere() {
  return (
    <section className="map" id="getting-there">
      <div className="map-canvas">
        <svg viewBox={MAP_VIEW} role="img"
          aria-label="Map of the drive from Liberia airport to Costa Sota, south on Route 21 and then west on Route 151 to Playas del Coco">
          <path className="map-land" d={LAND} />
          <path className="map-roads" d={ROADS} />
          <path className="map-route" d={ROUTE} />
        </svg>
        {PLACES.map((p) => (
          <span key={p.name} className={`map-place map-${p.side}${p.major ? " map-major" : ""}`}
            style={{ left: `${p.x}%`, top: `${p.y}%` }} aria-hidden="true">
            <span>{p.name}</span>
          </span>
        ))}
        <a className="map-credit" href="https://www.openstreetmap.org/copyright">Map data from OpenStreetMap</a>
      </div>
      <div className="map-text">
        <h2>Seventeen miles from the airport</h2>
        <p>
          Fly into Liberia (LIR). From there it&rsquo;s 30 to 40 minutes on two paved roads: Route 21 south, then Route
          151 west until you reach Playas del Coco. The house is about five minutes from the beach in town.
        </p>
      </div>
    </section>
  );
}
