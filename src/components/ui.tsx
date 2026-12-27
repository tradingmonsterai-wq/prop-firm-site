import Link from "next/link";
import { PHASE_LABEL, type Phase } from "@/lib/types";

/** One bar per phase to pass, then a filled dot for the funded account. */
export function PhaseTrack({ phase }: { phase: Phase }) {
  const steps = phase === "instant" ? 0 : Number(phase);
  return (
    <span className="track" aria-hidden="true">
      {Array.from({ length: steps }, (_, i) => (
        <i key={i} />
      ))}
      <b />
    </span>
  );
}

export function PhaseTag({ phase }: { phase: Phase }) {
  return (
    <span className="phase-tag">
      <PhaseTrack phase={phase} />
      {PHASE_LABEL[phase]}
    </span>
  );
}

export function Logo({ name, url, large }: { name: string; url: string; large?: boolean }) {
  const className = large ? "logo logo-large" : "logo";
  // Logos are links the admin pastes from any host, so next/image cannot be configured for them.
  // eslint-disable-next-line @next/next/no-img-element
  if (url) return <img className={className} src={url} alt="" loading="lazy" />;
  return (
    <span className={className} aria-hidden="true">
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

export function Stars({ rating }: { rating: number }) {
  return (
    <span className="stars" role="img" aria-label={`${rating} out of 5 stars`}>
      <span style={{ width: `${(rating / 5) * 100}%` }}>★★★★★</span>
      ★★★★★
    </span>
  );
}

export function Rating({ rating, count }: { rating: number | null; count: number }) {
  if (rating == null) return <span className="muted">No reviews yet</span>;
  return (
    <span className="rating">
      <strong>{rating.toFixed(1)}</strong>
      <Stars rating={rating} />
      <span className="muted">({count})</span>
    </span>
  );
}

export function Out({ href, className, children }: { href: string; className?: string; children: React.ReactNode }) {
  return (
    <a href={href} className={className} target="_blank" rel="sponsored noopener noreferrer">
      {children}
    </a>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="empty">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function FirmLine({ name, slug, logo }: { name: string; slug: string; logo: string }) {
  return (
    <Link href={`/firms/${slug}`} className="firm-line">
      <Logo name={name} url={logo} />
      <strong>{name}</strong>
    </Link>
  );
}
