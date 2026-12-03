import { Suspense } from 'react';
import DirectPage from '@/src/components/playoffs/DirectPage';

// DirectPage reads ?to= and ?team= from the URL, which needs a Suspense boundary for static builds.
export default function Page() {
  return <Suspense><DirectPage /></Suspense>;
}
