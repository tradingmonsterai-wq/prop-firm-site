import Link from "next/link";
import { FirmList } from "@/components/firm-list";
import { Empty, PhaseTrack } from "@/components/ui";
import { listFirms } from "@/lib/data";
import { MARKETS, PHASES, PHASE_LABEL, isPhase } from "@/lib/types";

type Search = Promise<Record<string, string | string[] | undefined>>;

export default async function Directory({ searchParams }: { searchParams: Search }) {
  const params = await searchParams;
  const get = (key: string) => (typeof params[key] === "string" ? (params[key] as string).trim().slice(0, 100) : "");
  const phase = isPhase(params.phase) ? params.phase : undefined;
  const other = { market: get("market"), platform: get("platform"), search: get("search"), sort: get("sort") };

  // Counts on the phase buttons follow the other filters, so they say what a click will show.
  const [everyFirm, matching, inPhase] = await Promise.all([
    listFirms(), listFirms(other), phase ? listFirms({ ...other, phase }) : null,
  ]);
  const firms = inPhase ?? matching;
  const platforms = [...new Set(everyFirm.flatMap((firm) => firm.platforms))].sort();

  const href = (value?: string) => {
    const next = new URLSearchParams(Object.entries(other).filter(([, v]) => v));
    if (value) next.set("phase", value);
    return next.size ? `/?${next}` : "/";
  };
  const filtered = Boolean(phase || other.market || other.platform || other.search);

  return (
    <>
      <section className="intro">
        <h1>How many phases before you&apos;re funded?</h1>
        <p>Pick a challenge type to see the prop firms that offer it.</p>
        <nav className="phases" aria-label="Filter by phase">
          <Link href={href()} scroll={false} aria-current={!phase ? "true" : undefined}>
            <strong>All firms</strong>
            <span>{matching.length}</span>
          </Link>
          {PHASES.map((value) => (
            <Link key={value} href={href(value)} scroll={false} aria-current={phase === value ? "true" : undefined}>
              <PhaseTrack phase={value} />
              <strong>{PHASE_LABEL[value]}</strong>
              <span>{matching.filter((firm) => firm.phases.includes(value)).length}</span>
            </Link>
          ))}
        </nav>
      </section>

      <form className="filters" action="/" key={JSON.stringify([phase, other])}>
        {phase && <input type="hidden" name="phase" value={phase} />}
        <label>Search<input type="search" name="search" defaultValue={other.search} placeholder="Firm name" /></label>
        <label>
          Market
          <select name="market" defaultValue={other.market}>
            <option value="">Any</option>
            {MARKETS.map((market) => <option key={market}>{market}</option>)}
          </select>
        </label>
        <label>
          Platform
          <select name="platform" defaultValue={other.platform}>
            <option value="">Any</option>
            {platforms.map((platform) => <option key={platform}>{platform}</option>)}
          </select>
        </label>
        <label>
          Sort by
          <select name="sort" defaultValue={other.sort || "rating"}>
            <option value="rating">Highest rated</option>
            <option value="price">Lowest price</option>
            <option value="split">Highest split</option>
            <option value="allocation">Largest allocation</option>
            <option value="name">Name</option>
          </select>
        </label>
        <button className="button">Apply</button>
        {filtered && <Link href="/">Clear</Link>}
      </form>

      {firms.length > 0 ? (
        <FirmList firms={firms} />
      ) : filtered ? (
        <Empty title="No firms match these filters"><p><Link href="/">Clear the filters</Link> to see every firm.</p></Empty>
      ) : (
        <Empty title="No firms listed yet"><p>Firms appear here once they are added in the admin console.</p></Empty>
      )}
    </>
  );
}
