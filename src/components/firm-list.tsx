"use client";

import Link from "next/link";
import { useState } from "react";
import { CopyCode } from "./client";
import { Logo, PhaseTag, Rating } from "./ui";
import { money, percent, size } from "@/lib/format";
import { PHASES, type FirmSummary } from "@/lib/types";

export function FirmList({ firms }: { firms: FirmSummary[] }) {
  const [picked, setPicked] = useState<{ slug: string; name: string }[]>([]);
  const toggle = (firm: FirmSummary) =>
    setPicked((now) =>
      now.some((item) => item.slug === firm.slug)
        ? now.filter((item) => item.slug !== firm.slug)
        : [...now, { slug: firm.slug, name: firm.name }].slice(-2),
    );

  return (
    <>
      <table className="firms">
        <thead>
          <tr>
            <th scope="col">Firm</th>
            <th scope="col">Phases</th>
            <th scope="col" className="num">From</th>
            <th scope="col" className="num">Split</th>
            <th scope="col" className="num">Max allocation</th>
            <th scope="col">Promo code</th>
            <th scope="col">Compare</th>
          </tr>
        </thead>
        <tbody>
          {firms.map((firm) => (
            <tr key={firm.id}>
              <th scope="row">
                <Link href={`/firms/${firm.slug}`} className="firm-cell">
                  <Logo name={firm.name} url={firm.logo_url} />
                  <span>
                    <strong>{firm.name}</strong>
                    <Rating rating={firm.rating} count={firm.review_count} />
                  </span>
                </Link>
              </th>
              <td data-label="Phases">
                <span className="tags">
                  {PHASES.filter((phase) => firm.phases.includes(phase)).map((phase) => (
                    <PhaseTag key={phase} phase={phase} />
                  ))}
                  {firm.phases.length === 0 && "–"}
                </span>
              </td>
              <td data-label="From" className="num">{money(firm.min_price)}</td>
              <td data-label="Split" className="num">{percent(firm.profit_split)}</td>
              <td data-label="Max allocation" className="num">{size(firm.max_allocation)}</td>
              <td data-label="Promo code">
                {firm.promo_code ? (
                  <span className="promo-cell">
                    <CopyCode code={firm.promo_code} />
                    <small>{firm.promo_discount}</small>
                  </span>
                ) : "–"}
              </td>
              <td data-label="Compare">
                <input
                  type="checkbox"
                  aria-label={`Compare ${firm.name}`}
                  checked={picked.some((item) => item.slug === firm.slug)}
                  onChange={() => toggle(firm)}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {picked.length > 0 && (
        <div className="compare-bar" role="status">
          <span>
            {picked[0].name} <em>vs</em> {picked[1]?.name ?? "pick one more"}
          </span>
          {picked.length === 2 && (
            <Link className="button" href={`/compare?a=${picked[0].slug}&b=${picked[1].slug}`}>Compare</Link>
          )}
          <button type="button" className="link-button" onClick={() => setPicked([])}>Clear</button>
        </div>
      )}
    </>
  );
}
