import SiteFooter from "../_site/SiteFooter";
import { GuestsProvider } from "../_site/guests";

export default function CostaSotaPagesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <GuestsProvider>
      {children}
      <SiteFooter />
    </GuestsProvider>
  );
}
