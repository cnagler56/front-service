import type { Content } from "./content";

export default function Reviews({ title, list }: Content["reviews"]) {
  return (
    <section className="reviews" id="reviews">
      <h1>{title}</h1>
      <div className="reviews-list">
        {list.map((r, i) => (
          <figure key={i}>
            <blockquote>&ldquo;{r.text}&rdquo;</blockquote>
            <figcaption>{r.who}, {r.when}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
