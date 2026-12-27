/** Word for word from the reviews page on costasota.com. */
const REVIEWS = [
  {
    text: "Costa Sota took our vacation to the next level. This rental was truly spectacular and we especially loved the pickleball court!",
    who: "Josh Wong", when: "November 2024",
  },
  {
    text: "Thank you for the use of such a gorgeous home - very well stocked with necessities and so so comfortable. Will be back!",
    who: "Charleen", when: "February 2025",
  },
  {
    text: "The hosts here are amazing! We loved this rental and it was perfect for us and our kids.",
    who: "Alli Englesma", when: "February 2025",
  },
];

export default function Reviews() {
  return (
    <section className="reviews" id="reviews">
      <h1>From people who stayed</h1>
      <div className="reviews-list">
        {REVIEWS.map((r) => (
          <figure key={r.who}>
            <blockquote>&ldquo;{r.text}&rdquo;</blockquote>
            <figcaption>{r.who}, {r.when}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
