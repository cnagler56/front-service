import SiteFooter from "../_site/SiteFooter";
import SiteHeader from "../_site/SiteHeader";

export default function DancePagesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
