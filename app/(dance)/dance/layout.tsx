import SiteFooter from "../_site/SiteFooter";
import SiteHeader from "../_site/SiteHeader";
import TopBar from "../_site/TopBar";

export default function DancePagesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <>
      <SiteHeader />
      <TopBar />
      <main>{children}</main>
      <SiteFooter />
    </>
  );
}
