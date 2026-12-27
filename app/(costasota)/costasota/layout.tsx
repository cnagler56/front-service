import SiteFooter from "../_site/SiteFooter";
import { TripProvider } from "../_site/trip";

export default function CostaSotaPagesLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <TripProvider>
      {children}
      <SiteFooter />
    </TripProvider>
  );
}
