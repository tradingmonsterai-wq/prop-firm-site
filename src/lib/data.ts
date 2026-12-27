import "server-only";
import { query } from "./db";
import type { Challenge, Firm, FirmSummary, FreeAccount, Phase, PromoCode, Review } from "./types";

const FIRM = `f.id, f.slug, f.name, f.logo_url, f.website_url, f.description, f.country, f.founded_year,
  f.markets, f.platforms, f.profit_split, f.max_allocation, f.payout_frequency, f.payout_methods,
  f.news_trading, f.ea_trading, f.weekend_holding, f.published`;

const LIVE_PROMO = "p.active and (p.expires_on is null or p.expires_on >= current_date)";
const LIVE_FREE = "a.active and (a.ends_on is null or a.ends_on >= current_date)";

/** With a phase, the lowest price covers only that phase, so a filtered list never quotes another challenge's price. */
const summary = (phase?: Phase) => `select ${FIRM},
  coalesce((select array_agg(distinct c.phase) from challenges c where c.firm_id = f.id), '{}') as phases,
  (select min(c.price) from challenges c where c.firm_id = f.id ${phase ? `and c.phase = '${phase}'` : ""}) as min_price,
  (select avg(r.rating)::float8 from reviews r where r.firm_id = f.id and not r.hidden) as rating,
  (select count(*)::int from reviews r where r.firm_id = f.id and not r.hidden) as review_count,
  (select p.code from promo_codes p where p.firm_id = f.id and ${LIVE_PROMO} order by p.id desc limit 1) as promo_code,
  (select p.discount from promo_codes p where p.firm_id = f.id and ${LIVE_PROMO} order by p.id desc limit 1) as promo_discount
  from firms f`;

export type DirectoryFilter = {
  phase?: Phase;
  market?: string;
  platform?: string;
  search?: string;
  sort?: string;
};

const SORTS: Record<string, string> = {
  rating: "rating desc nulls last, review_count desc, name",
  price: "min_price asc nulls last, name",
  split: "profit_split desc nulls last, name",
  allocation: "max_allocation desc nulls last, name",
  name: "name",
};

export function listFirms(filter: DirectoryFilter = {}) {
  const params: unknown[] = [];
  const where = ["published"];
  const add = (value: unknown, clause: (n: number) => string) => {
    params.push(value);
    where.push(clause(params.length));
  };
  if (filter.phase) add(filter.phase, (n) => `$${n} = any(phases)`);
  if (filter.market) add(filter.market, (n) => `$${n} = any(markets)`);
  if (filter.platform) add(filter.platform, (n) => `$${n} = any(platforms)`);
  if (filter.search) add(filter.search, (n) => `strpos(lower(name), lower($${n}::text)) > 0`);
  const order = Object.hasOwn(SORTS, filter.sort ?? "") ? SORTS[filter.sort!] : SORTS.rating;
  return query<FirmSummary>(
    `select * from (${summary(filter.phase)}) s where ${where.join(" and ")} order by ${order}`,
    params,
  );
}

export const listAllFirms = () => query<FirmSummary>(`${summary()} order by f.name`);

export const firmOptions = () =>
  query<{ id: number; name: string }>("select id, name from firms order by name");

export async function firmBySlug(slug: string) {
  const rows = await query<FirmSummary>(`${summary()} where f.slug = $1 and f.published`, [slug]);
  return rows[0] ?? null;
}

export async function firmById(id: number) {
  return (await query<Firm>(`select ${FIRM} from firms f where f.id = $1`, [id]))[0] ?? null;
}

export const challengesFor = (firmId: number) =>
  query<Challenge>(
    `select id, name, phase, account_size, price, profit_target, daily_loss, max_loss
     from challenges where firm_id = $1
     order by case phase when 'instant' then 0 else phase::int end, account_size, id`,
    [firmId],
  );

const PROMO = `select p.id, p.firm_id, f.name as firm_name, f.slug as firm_slug, f.logo_url as firm_logo,
  p.code, p.discount, p.details, p.url, p.expires_on::text as expires_on, p.active
  from promo_codes p join firms f on f.id = p.firm_id`;

export const livePromos = (firmId?: number) =>
  query<PromoCode>(
    `${PROMO} where ${LIVE_PROMO} and f.published ${firmId ? "and f.id = $1" : ""} order by p.id desc`,
    firmId ? [firmId] : [],
  );
export const allPromos = () => query<PromoCode>(`${PROMO} order by p.id desc`);
export const promoById = async (id: number) =>
  (await query<PromoCode>(`${PROMO} where p.id = $1`, [id]))[0] ?? null;

const FREE = `select a.id, a.firm_id, f.name as firm_name, f.slug as firm_slug, f.logo_url as firm_logo,
  a.title, a.account_size, a.phase, a.details, a.how_to_claim, a.url, a.ends_on::text as ends_on, a.active
  from free_accounts a join firms f on f.id = a.firm_id`;

export const liveFreeAccounts = (firmId?: number) =>
  query<FreeAccount>(
    `${FREE} where ${LIVE_FREE} and f.published ${firmId ? "and f.id = $1" : ""} order by a.id desc`,
    firmId ? [firmId] : [],
  );
export const allFreeAccounts = () => query<FreeAccount>(`${FREE} order by a.id desc`);
export const freeAccountById = async (id: number) =>
  (await query<FreeAccount>(`${FREE} where a.id = $1`, [id]))[0] ?? null;

const REVIEW = `select r.id, r.firm_id, f.name as firm_name, f.slug as firm_slug, r.user_name, r.rating,
  r.phase, r.body, r.hidden, r.created_at::date::text as created_on
  from reviews r join firms f on f.id = r.firm_id`;

export const reviewsFor = (firmId: number) =>
  query<Review>(`${REVIEW} where r.firm_id = $1 and not r.hidden order by r.created_at desc limit 200`, [firmId]);
export const allReviews = () => query<Review>(`${REVIEW} order by r.created_at desc limit 500`);
export const reviewBy = async (firmId: number, email: string) =>
  (await query<Review>(`${REVIEW} where r.firm_id = $1 and r.user_email = $2`, [firmId, email]))[0] ?? null;
