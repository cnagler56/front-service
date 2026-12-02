import { Suspense } from 'react';
import TeamPage from '@/src/components/playoffs/TeamPage';

// TeamPage reads ?id= from the URL, which needs a Suspense boundary for static builds.
export default function Page() {
  return <Suspense><TeamPage /></Suspense>;
}
