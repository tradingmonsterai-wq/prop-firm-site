import type { Metadata } from "next";
import Link from "next/link";
import { Empty, Logo, PhaseTag, Rating } from "@/components/ui";
import { challengesFor, listFirms } from "@/lib/data";
import { money, percent, size } from "@/lib/format";
import { PHASES, type Challenge, type FirmSummary } from "@/lib/types";

export const metadata: Metadata = { title: "Compare two prop firms" };

type Row = { label: React.ReactNode; key: string; cells: [React.ReactNode, React.ReactNode]; best?: 0 | 1 | null };
type Search = Promise<Record<string, string | string[] | undefined>>;

function better(a: number | null, b: number | null, want: "high" | "low"): 0 | 1 | null {
  if (a == null || b == null || a === b) return null;
  return a > b === (want === "high") ? 0 : 1;
}

function Rows({ rows }: { rows: Row[] }) {
  return rows.map((row) => (
    <tr key={row.key}>
      <th scope="row">{row.label}</th>
      {row.cells.map((cell, i) => (
        <td key={i} className={row.best === i ? "best" : undefined}>
          {cell || "–"}{row.best === i && <small>Better</small>}
        </td>
      ))}
    </tr>
  ));
}

/** Pairs up challenges both firms sell at the same phase and account size, using the cheapest of each. */
function sharedChallenges(a: Challenge[], b: Challenge[]) {
  const cheapest = (list: Challenge[]) => {
    const found = new Map<string, Challenge>();
    for (const item of list) {
      const key = `${item.phase}:${item.account_size}`;
      const now = found.get(key);
      if (!now || (item.price ?? Infinity) < (now.price ?? Infinity)) found.set(key, item);
    }
    return found;
  };
  const [left, right] = [cheapest(a), cheapest(b)];
  return [...left].flatMap(([key, item]) => {
    const match = right.get(key);
    return match ? [{ key, pair: [item, match] as const }] : [];
  });
}

export default async function Compare({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const firms = await listFirms({ sort: "name" });
  const a = firms.find((firm) => firm.slug === params.a);
  const b = firms.find((firm) => firm.slug === params.b);

  return (
    <>
      <h1>Firm vs firm</h1>
      {firms.length < 2 ? (
        <Empty title="Two firms are needed to compare"><p>Come back once more firms are listed.</p></Empty>
      ) : (
        <form className="versus" action="/compare" key={`${a?.slug}|${b?.slug}`}>
          {(["a", "b"] as const).map((side) => (
            <label key={side}>
              {side === "a" ? "First firm" : "Second firm"}
              <select name={side} required defaultValue={(side === "a" ? a : b)?.slug ?? ""}>
                <option value="" disabled>Choose a firm</option>
                {firms.map((firm) => <option key={firm.id} value={firm.slug}>{firm.name}</option>)}
              </select>
            </label>
          ))}
          <button className="button">Compare</button>
        </form>
      )}
      {a && b && (a.id === b.id ? <p className="message error">Choose two different firms.</p> : <Result a={a} b={b} />)}
    </>
  );
}

async function Result({ a, b }: { a: FirmSummary; b: FirmSummary }) {
  const [left, right] = await Promise.all([challengesFor(a.id), challengesFor(b.id)]);
  const pair = [a, b] as const;
  const row = (key: string, show: (firm: FirmSummary) => React.ReactNode, best?: Row["best"]): Row => ({
    key, label: key, cells: [show(a), show(b)], best,
  });
  const general: Row[] = [
    row("Trader rating", (f) => <Rating rating={f.rating} count={f.review_count} />, better(a.rating, b.rating, "high")),
    row("Phases", (f) => <span className="tags">{PHASES.filter((p) => f.phases.includes(p)).map((p) => <PhaseTag key={p} phase={p} />)}</span>),
    row("Cheapest challenge", (f) => money(f.min_price), better(a.min_price, b.min_price, "low")),
    row("Profit split", (f) => percent(f.profit_split), better(a.profit_split, b.profit_split, "high")),
    row("Max allocation", (f) => size(f.max_allocation), better(a.max_allocation, b.max_allocation, "high")),
    row("Payouts", (f) => f.payout_frequency),
    row("Payout methods", (f) => f.payout_methods),
    row("Markets", (f) => f.markets.join(", ")),
    row("Platforms", (f) => f.platforms.join(", ")),
    row("News trading", (f) => f.news_trading),
    row("Trading bots (EAs)", (f) => f.ea_trading),
    row("Weekend holding", (f) => f.weekend_holding),
    row("Country", (f) => f.country),
    row("Founded", (f) => f.founded_year),
    row("Promo code", (f) => f.promo_code && `${f.promo_code} (${f.promo_discount})`),
  ];
  const shared = sharedChallenges(left, right);

  return (
    <div className="scroll">
      <table className="compare">
        <thead>
          <tr>
            <td />
            {pair.map((firm) => (
              <th key={firm.id} scope="col">
                <Link href={`/firms/${firm.slug}`} className="firm-line">
                  <Logo name={firm.name} url={firm.logo_url} /><strong>{firm.name}</strong>
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody><Rows rows={general} /></tbody>
        {shared.map(({ key, pair: [x, y] }) => (
          <tbody key={key}>
            <tr className="group">
              <th colSpan={3} scope="colgroup"><PhaseTag phase={x.phase} /> {size(x.account_size)} account</th>
            </tr>
            <Rows rows={[
              { key: "price", label: "Price", cells: [money(x.price), money(y.price)], best: better(x.price, y.price, "low") },
              { key: "target", label: "Profit target", cells: [x.profit_target, y.profit_target] },
              { key: "daily", label: "Daily loss limit", cells: [percent(x.daily_loss), percent(y.daily_loss)], best: better(x.daily_loss, y.daily_loss, "high") },
              { key: "max", label: "Max loss limit", cells: [percent(x.max_loss), percent(y.max_loss)], best: better(x.max_loss, y.max_loss, "high") },
            ]} />
          </tbody>
        ))}
      </table>
      {shared.length === 0 && <p className="muted">These firms have no challenge with the same phase and account size, so there is no price match-up.</p>}
    </div>
  );
}
