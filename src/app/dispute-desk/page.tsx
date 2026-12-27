import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Dispute desk, coming soon" };

export default function DisputeDesk() {
  return (
    <section className="soon">
      <p className="soon-tag">Coming soon</p>
      <h1>Payout denied? The dispute desk is on its way.</h1>
      <p>You&apos;ll be able to report a payout problem with a prop firm here. It isn&apos;t open yet.</p>
      <Link href="/" className="button">Browse the directory</Link>
    </section>
  );
}
