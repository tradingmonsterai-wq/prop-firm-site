import type { Metadata } from "next";
import { FreeRow } from "@/components/offers";
import { Empty } from "@/components/ui";
import { liveFreeAccounts } from "@/lib/data";

export const metadata: Metadata = { title: "Free prop firm accounts" };

export default async function FreeAccounts() {
  const offers = await liveFreeAccounts();
  return (
    <>
      <h1>Free accounts</h1>
      <p className="lede">Challenge accounts and giveaways you can enter without paying a fee.</p>
      {offers.length ? (
        <ul className="offers">{offers.map((offer) => <FreeRow key={offer.id} offer={offer} showFirm />)}</ul>
      ) : <Empty title="No free accounts right now"><p>New offers are listed here as soon as they open.</p></Empty>}
    </>
  );
}
