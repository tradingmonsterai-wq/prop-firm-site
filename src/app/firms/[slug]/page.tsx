import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ReviewForm, SignIn } from "@/components/client";
import { FreeRow, PromoRow } from "@/components/offers";
import { Logo, Out, PhaseTag, Rating, Stars } from "@/components/ui";
import { currentUser, devLogin, googleReady } from "@/lib/auth";
import { challengesFor, firmBySlug, liveFreeAccounts, livePromos, reviewBy, reviewsFor } from "@/lib/data";
import { day, money, percent, size } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const firm = await firmBySlug((await params).slug);
  return firm
    ? { title: `${firm.name} challenges, rules and reviews`, description: firm.description.slice(0, 160) || undefined }
    : {};
}

export default async function FirmPage({ params }: Props) {
  const firm = await firmBySlug((await params).slug);
  if (!firm) notFound();
  const user = await currentUser();
  const [challenges, promos, free, reviews, mine] = await Promise.all([
    challengesFor(firm.id), livePromos(firm.id), liveFreeAccounts(firm.id), reviewsFor(firm.id),
    user ? reviewBy(firm.id, user.email) : null,
  ]);
  const facts: [string, string][] = [
    ["Profit split", percent(firm.profit_split)],
    ["Max allocation", size(firm.max_allocation)],
    ["Payouts", firm.payout_frequency],
    ["Payout methods", firm.payout_methods],
    ["Markets", firm.markets.join(", ")],
    ["Platforms", firm.platforms.join(", ")],
    ["News trading", firm.news_trading],
    ["Trading bots (EAs)", firm.ea_trading],
    ["Weekend holding", firm.weekend_holding],
    ["Country", firm.country],
    ["Founded", firm.founded_year ? String(firm.founded_year) : ""],
  ];

  return (
    <article>
      <header className="firm-head">
        <Logo name={firm.name} url={firm.logo_url} large />
        <div>
          <h1>{firm.name}</h1>
          <Rating rating={firm.rating} count={firm.review_count} />
        </div>
        <div className="firm-head-actions">
          <Link href={`/compare?a=${firm.slug}`} className="button quiet">Compare</Link>
          {firm.website_url && <Out href={firm.website_url} className="button">Visit firm</Out>}
        </div>
      </header>
      {firm.description && <p className="lede">{firm.description}</p>}

      <dl className="facts">
        {facts.filter(([, value]) => value && value !== "–").map(([label, value]) => (
          <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>

      {(promos.length > 0 || free.length > 0) && (
        <section>
          <h2>Offers</h2>
          <ul className="offers">
            {promos.map((promo) => <PromoRow key={promo.id} promo={promo} />)}
            {free.map((offer) => <FreeRow key={offer.id} offer={offer} />)}
          </ul>
        </section>
      )}

      <section>
        <h2>Challenges</h2>
        {challenges.length === 0 ? <p className="muted">No challenges listed yet.</p> : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Phase</th><th scope="col">Name</th><th scope="col" className="num">Account</th>
                  <th scope="col" className="num">Price</th><th scope="col">Profit target</th>
                  <th scope="col" className="num">Daily loss</th><th scope="col" className="num">Max loss</th>
                </tr>
              </thead>
              <tbody>
                {challenges.map((item) => (
                  <tr key={item.id}>
                    <td><PhaseTag phase={item.phase} /></td><td>{item.name || "–"}</td>
                    <td className="num">{size(item.account_size)}</td><td className="num">{money(item.price)}</td>
                    <td>{item.profit_target || "–"}</td>
                    <td className="num">{percent(item.daily_loss)}</td><td className="num">{percent(item.max_loss)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section id="reviews" className="reviews">
        <div>
          <h2>Reviews</h2>
          {reviews.length === 0 && <p className="muted">No reviews yet. Traded with {firm.name}? Be the first.</p>}
          <ul>
            {reviews.map((review) => (
              <li key={review.id}>
                <p className="review-meta">
                  <Stars rating={review.rating} />
                  <strong>{review.user_name}</strong>
                  {review.phase && <PhaseTag phase={review.phase} />}
                  <span className="muted">{day(review.created_on)}</span>
                </p>
                <p className="review-body">{review.body}</p>
              </li>
            ))}
          </ul>
        </div>
        <aside>
          <h3>{mine ? "Edit your review" : "Write a review"}</h3>
          {user ? <ReviewForm firmId={firm.id} existing={mine} /> : (
            <>
              <p>Sign in so each person can post one review per firm.</p>
              <SignIn google={googleReady} dev={devLogin} />
            </>
          )}
        </aside>
      </section>
    </article>
  );
}
