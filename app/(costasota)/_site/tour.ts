/** The photo tour, in the order you would walk it. Each inner list is one row on a wide screen. */
export type Shot = { file: string; alt: string; ratio?: number };

const WIDE = 16 / 9; // the drone and sunset shots; everything else is 3:2

export const TOUR: { room: string; rows: Shot[][] }[] = [
  {
    room: "Outside",
    rows: [
      [
        { file: "pool-sunset", alt: "The infinity pool at sunset, looking over the hills to the bay", ratio: WIDE },
        { file: "pool-deck", alt: "Covered deck with sofas beside the infinity pool" },
      ],
      [
        { file: "deck-loungers", alt: "The long deck, with loungers along the rail and a cornhole set" },
        { file: "court", alt: "Blue and green pickleball court with the bay behind it" },
        { file: "outdoor-table", alt: "Round outdoor table next to the grill" },
      ],
      [
        { file: "grill", alt: "Outdoor kitchen with a gas grill, drinks fridge and sink" },
        { file: "patio-sofas", alt: "Sofas and armchairs under the deck roof" },
      ],
      [
        { file: "hillside-dusk", alt: "The house and its lit court on the hillside at dusk", ratio: WIDE },
        { file: "court-night", alt: "The house at night, with the court lights on below the pool", ratio: WIDE },
      ],
    ],
  },
  {
    room: "Living and kitchen",
    rows: [
      [
        { file: "great-room", alt: "Two-story great room with the long dining table and doors open to the deck" },
        { file: "living-view", alt: "Living room sofas facing the TV, with the deck and hills outside" },
      ],
      [
        { file: "kitchen", alt: "Kitchen with wood cabinets and an island with four stools" },
        { file: "dining", alt: "Live-edge wood dining table under tall windows" },
        { file: "stairs", alt: "Stairwell lined with stacked stone" },
      ],
      [
        { file: "kitchen-island", alt: "Kitchen island, double wall oven and range" },
        { file: "dining-deck", alt: "Dining table beside the glass doors to the deck" },
        { file: "living-tv", alt: "Living room with a wood media wall and coffee table" },
      ],
      [
        { file: "front-door", alt: "Front door open to the living room, with the bay visible straight through", ratio: 1.25 },
        { file: "landing", alt: "Upstairs landing with a wall of glass facing the bay" },
        { file: "office", alt: "Office with a desk at the window, a sofa and a TV" },
      ],
    ],
  },
  {
    room: "Bedrooms",
    rows: [
      [
        { file: "king-balcony", alt: "King bedroom with a bird-of-paradise painting and a view of the bay" },
        { file: "king-pool", alt: "King bedroom that opens onto the pool deck" },
      ],
      [
        { file: "king-corner", alt: "King bedroom with glass doors facing the bay" },
        { file: "king-wardrobe", alt: "King bedroom with a full wall of wood wardrobes" },
        { file: "king-garden", alt: "King bedroom with a bench at the foot of the bed" },
      ],
      [
        { file: "bunks-stairs", alt: "Bunk room with twin beds built above queen beds, reached by wood steps" },
        { file: "bunks-row", alt: "The row of three queen beds in the bunk room, with twins above" },
      ],
      [
        { file: "king-pool-bed", alt: "King bed with blue pillows under a leaf painting" },
        { file: "king-balcony-bed", alt: "King bed under the bird-of-paradise painting" },
      ],
    ],
  },
  {
    room: "Bathrooms",
    rows: [
      [
        { file: "bath-shower-view", alt: "Bathroom with a large glass shower and a view of the water in the mirror" },
        { file: "bath-pebble", alt: "Bathroom with two sinks and a walk-in shower with a pebble floor" },
        { file: "bath-glass", alt: "Bathroom with a long vanity and a glass shower" },
      ],
      [
        { file: "bath-mirror", alt: "Two sinks under a wide mirror, with shelves of towels" },
        { file: "bath-tub", alt: "Bathroom with a bathtub and shower" },
      ],
    ],
  },
];
