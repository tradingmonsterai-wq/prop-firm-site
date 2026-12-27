export const PHASES = ["instant", "1", "2", "3"] as const;
export type Phase = (typeof PHASES)[number];
export const PHASE_LABEL: Record<Phase, string> = {
  instant: "Instant",
  "1": "1-step",
  "2": "2-step",
  "3": "3-step",
};
export const MARKETS = ["Forex", "Futures", "Crypto", "Perps", "Stocks"];
export const RULES = ["Allowed", "Restricted", "Not allowed"];

export const isPhase = (value: unknown): value is Phase => PHASES.includes(value as Phase);

export type Firm = {
  id: number;
  slug: string;
  name: string;
  logo_url: string;
  website_url: string;
  description: string;
  country: string;
  founded_year: number | null;
  markets: string[];
  platforms: string[];
  profit_split: number | null;
  max_allocation: number | null;
  payout_frequency: string;
  payout_methods: string;
  news_trading: string;
  ea_trading: string;
  weekend_holding: string;
  published: boolean;
};

export type FirmSummary = Firm & {
  phases: Phase[];
  min_price: number | null;
  rating: number | null;
  review_count: number;
  promo_code: string | null;
  promo_discount: string | null;
};

export type Challenge = {
  id: number;
  name: string;
  phase: Phase;
  account_size: number;
  price: number | null;
  profit_target: string;
  daily_loss: number | null;
  max_loss: number | null;
};

export type PromoCode = {
  id: number;
  firm_id: number;
  firm_name: string;
  firm_slug: string;
  firm_logo: string;
  code: string;
  discount: string;
  details: string;
  url: string;
  expires_on: string | null;
  active: boolean;
};

export type FreeAccount = {
  id: number;
  firm_id: number;
  firm_name: string;
  firm_slug: string;
  firm_logo: string;
  title: string;
  account_size: number | null;
  phase: Phase | "";
  details: string;
  how_to_claim: string;
  url: string;
  ends_on: string | null;
  active: boolean;
};

export type Review = {
  id: number;
  firm_id: number;
  firm_name: string;
  firm_slug: string;
  user_name: string;
  rating: number;
  phase: Phase | "";
  body: string;
  hidden: boolean;
  created_on: string;
};
