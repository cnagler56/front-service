import SiteFooter from "@/src/components/costasota/SiteFooter";
import { GuestsProvider } from "@/src/components/costasota/guests";

export default function CostaSotaPagesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <GuestsProvider>
      {children}
      <SiteFooter />
    </GuestsProvider>
  );
}
