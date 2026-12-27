import type { Metadata } from "next";
import { PromoRow } from "@/components/offers";
import { Empty } from "@/components/ui";
import { livePromos } from "@/lib/data";

export const metadata: Metadata = { title: "Prop firm promo codes" };

export default async function PromoCodes() {
  const promos = await livePromos();
  return (
    <>
      <h1>Promo codes</h1>
      <p className="lede">Copy a code and enter it at checkout on the firm&apos;s site.</p>
      {promos.length ? (
        <ul className="offers">{promos.map((promo) => <PromoRow key={promo.id} promo={promo} showFirm />)}</ul>
      ) : <Empty title="No codes right now"><p>New codes are listed here when a firm releases one.</p></Empty>}
    </>
  );
}
