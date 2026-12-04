import { Suspense } from 'react';
import ResetPasswordPage from '@/src/components/playoffs/ResetPasswordPage';

// ResetPasswordPage reads ?token= from the URL, which needs a Suspense boundary for static builds.
export default function Page() {
  return <Suspense><ResetPasswordPage /></Suspense>;
}
