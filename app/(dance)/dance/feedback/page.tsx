import type { Metadata } from "next";
import FeedbackForm from "../../_site/FeedbackForm";

export const metadata: Metadata = { title: "Feedback" };

export default function FeedbackPage() {
  return (
    <>
      <h1>Feedback</h1>
      <p>What would make this site better? Tell us what&rsquo;s missing, confusing or wrong, or what you wish it did.</p>
      <FeedbackForm />
    </>
  );
}
