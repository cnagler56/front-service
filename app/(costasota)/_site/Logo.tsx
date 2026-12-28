/**
 * The owners' own logo, traced from the picture on their first site: an oval ring with the name, Minnesota, a palm and a pine.
 * It takes the color of the text around it. The drawing is a file of its own, so pages that show it more than once
 * load it once. The browser tab and phone icons are the same drawing: icon.svg, apple-icon.png and public/costasota/app.
 */
export default function Logo({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 186.4 240" fill="currentColor" aria-hidden="true">
      <use href="/costasota/logo.svg#logo" />
    </svg>
  );
}
