"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signIn, signOut } from "next-auth/react";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { removeItem, saveReview } from "@/app/actions";
import { PHASES, PHASE_LABEL, type Review } from "@/lib/types";

export function NavLink({ href, children, exact, also }: { href: string; children: React.ReactNode; exact?: boolean; also?: string }) {
  const path = usePathname();
  const active = path === href || (!exact && path.startsWith(`${href}/`)) || (also != null && path.startsWith(also));
  return (
    <Link href={href} aria-current={active ? "page" : undefined}>
      {children}
    </Link>
  );
}

export function SignIn({ google, dev, className = "button" }: { google: boolean; dev: boolean; className?: string }) {
  if (google) {
    return (
      <button type="button" className={className} onClick={() => signIn("google")}>
        Sign in with Google
      </button>
    );
  }
  if (dev) {
    return (
      <button type="button" className={className} onClick={() => signIn("dev")}>
        Sign in (local test)
      </button>
    );
  }
  return <span className="muted">Google sign-in is not set up yet</span>;
}

export function SignOut() {
  return (
    <button type="button" className="link-button" onClick={() => signOut({ callbackUrl: "/" })}>
      Sign out
    </button>
  );
}

export function CopyCode({ code }: { code: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  return (
    <button
      type="button"
      className="code"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(code);
          setState("copied");
        } catch {
          setState("failed");
        }
        setTimeout(() => setState("idle"), 2000);
      }}
    >
      <span>{code}</span>
      <span className="code-action" aria-live="polite">
        {state === "copied" ? "Copied" : state === "failed" ? "Select to copy" : "Copy"}
      </span>
    </button>
  );
}

export function Submit({ children, className = "button" }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return (
    <button className={className} disabled={pending}>
      {pending ? "Saving…" : children}
    </button>
  );
}

export function DeleteButton({ kind, id, name }: { kind: "firm" | "promo" | "free" | "review"; id: number; name: string }) {
  const [asking, setAsking] = useState(false);
  if (!asking) {
    return (
      <button type="button" className="link-button danger" aria-label={`Delete ${name}`} onClick={() => setAsking(true)}>
        Delete
      </button>
    );
  }
  return (
    <form action={removeItem} className="confirm">
      <input type="hidden" name="kind" value={kind} />
      <input type="hidden" name="id" value={id} />
      <span>
        {kind === "firm" ? "Deletes its challenges, codes and reviews too." : "This can't be undone."}
      </span>
      <button className="link-button danger">Delete for good</button>
      <button type="button" className="link-button" onClick={() => setAsking(false)}>Keep</button>
    </form>
  );
}

export function ReviewForm({ firmId, existing }: { firmId: number; existing: Review | null }) {
  const [state, action] = useActionState(saveReview, {});
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [phase, setPhase] = useState<string>(existing?.phase ?? "");
  const [body, setBody] = useState(existing?.body ?? "");
  return (
    <form action={action} className="form review-form">
      <input type="hidden" name="firm_id" value={firmId} />
      <fieldset className="star-input">
        <legend>Your rating</legend>
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className={n <= rating ? "on" : ""}>
            <input type="radio" name="rating" value={n} checked={rating === n} onChange={() => setRating(n)} />
            <span aria-hidden="true">★</span>
            <span className="sr-only">{n} out of 5</span>
          </label>
        ))}
      </fieldset>
      <label>
        Which challenge did you take?
        <select name="phase" value={phase} onChange={(event) => setPhase(event.target.value)}>
          <option value="">Prefer not to say</option>
          {PHASES.map((value) => <option key={value} value={value}>{PHASE_LABEL[value]}</option>)}
        </select>
      </label>
      <label>
        Your review
        <textarea
          name="body" rows={5} required minLength={20} maxLength={3000} value={body}
          onChange={(event) => setBody(event.target.value)}
        />
      </label>
      <p className="muted">Your Google name is shown with the review. Your email is not.</p>
      <Message state={state} />
      <Submit>{existing ? "Update review" : "Post review"}</Submit>
    </form>
  );
}

export function Message({ state }: { state: { error?: string; ok?: string } }) {
  if (state.error) return <p className="message error" role="alert">{state.error}</p>;
  if (state.ok) return <p className="message ok" role="status">{state.ok}</p>;
  return null;
}
