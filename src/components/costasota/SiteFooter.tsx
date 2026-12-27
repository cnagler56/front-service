import Logo from "./Logo";

export default function SiteFooter() {
  return (
    <footer className="site-foot">
      <Logo className="foot-logo" words />
      <p>Scott &amp; Sue Vickerman<br />Scott &amp; Jean Nagel</p>
      <p>Coco Bay Estates, Lot 31<br />Coco, Guanacaste, Costa Rica</p>
      <p>
        <a href="https://www.instagram.com/costasota31/">Instagram</a><br />
        <a href="https://www.facebook.com/profile.php?id=61554806332099">Facebook</a>
      </p>
      {/* Remove when the site moves to its own domain. A plain link: Just4Ag is a separate root layout. */}
      <p><a href="/home">Back to Just4Ag</a></p>
    </footer>
  );
}
