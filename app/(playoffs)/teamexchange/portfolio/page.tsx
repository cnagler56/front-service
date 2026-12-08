import { Suspense } from 'react';
import PortfolioPage from '@/src/components/playoffs/PortfolioPage';

// PortfolioPage reads ?player= from the URL (the commissioner viewing a player), which needs a Suspense boundary for static builds.
export default function Page() {
  return <Suspense><PortfolioPage /></Suspense>;
}
