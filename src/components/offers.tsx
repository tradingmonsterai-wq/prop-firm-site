import { CopyCode } from "./client";
import { FirmLine, Out, PhaseTag } from "./ui";
import { day, size } from "@/lib/format";
import type { FreeAccount, PromoCode } from "@/lib/types";

export function PromoRow({ promo, showFirm }: { promo: PromoCode; showFirm?: boolean }) {
  return (
    <li className="offer">
      <div className="offer-main">
        {showFirm && <FirmLine name={promo.firm_name} slug={promo.firm_slug} logo={promo.firm_logo} />}
        <p className="offer-title">{promo.discount}</p>
        {promo.details && <p>{promo.details}</p>}
        {promo.expires_on && <p className="muted">Ends {day(promo.expires_on)}</p>}
      </div>
      <div className="offer-actions">
        <CopyCode code={promo.code} />
        {promo.url && <Out href={promo.url} className="button">Use on firm&apos;s site</Out>}
      </div>
    </li>
  );
}

export function FreeRow({ offer, showFirm }: { offer: FreeAccount; showFirm?: boolean }) {
  return (
    <li className="offer">
      <div className="offer-main">
        {showFirm && <FirmLine name={offer.firm_name} slug={offer.firm_slug} logo={offer.firm_logo} />}
        <p className="offer-title">{offer.title}</p>
        <p className="facts-inline">
          {offer.account_size != null && <span>{size(offer.account_size)} account</span>}
          {offer.phase && <PhaseTag phase={offer.phase} />}
          {offer.ends_on && <span>Ends {day(offer.ends_on)}</span>}
        </p>
        {offer.details && <p>{offer.details}</p>}
        {offer.how_to_claim && <p><strong>How to claim:</strong> {offer.how_to_claim}</p>}
      </div>
      {offer.url && (
        <div className="offer-actions">
          <Out href={offer.url} className="button">Claim account</Out>
        </div>
      )}
    </li>
  );
}
