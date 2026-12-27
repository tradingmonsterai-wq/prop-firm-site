export const SCHEMA = `
create table if not exists firms (
  id serial primary key,
  slug text not null unique,
  name text not null,
  logo_url text not null default '',
  website_url text not null default '',
  description text not null default '',
  country text not null default '',
  founded_year int,
  markets text[] not null default '{}',
  platforms text[] not null default '{}',
  profit_split double precision,
  max_allocation int,
  payout_frequency text not null default '',
  payout_methods text not null default '',
  news_trading text not null default '',
  ea_trading text not null default '',
  weekend_holding text not null default '',
  published boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists challenges (
  id serial primary key,
  firm_id int not null references firms(id) on delete cascade,
  name text not null default '',
  phase text not null check (phase in ('instant','1','2','3')),
  account_size int not null,
  price double precision,
  profit_target text not null default '',
  daily_loss double precision,
  max_loss double precision
);
create index if not exists challenges_firm on challenges(firm_id);
create table if not exists promo_codes (
  id serial primary key,
  firm_id int not null references firms(id) on delete cascade,
  code text not null,
  discount text not null,
  details text not null default '',
  url text not null default '',
  expires_on date,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists free_accounts (
  id serial primary key,
  firm_id int not null references firms(id) on delete cascade,
  title text not null,
  account_size int,
  phase text not null default '' check (phase in ('','instant','1','2','3')),
  details text not null default '',
  how_to_claim text not null default '',
  url text not null default '',
  ends_on date,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists reviews (
  id serial primary key,
  firm_id int not null references firms(id) on delete cascade,
  user_email text not null,
  user_name text not null,
  rating int not null check (rating between 1 and 5),
  phase text not null default '' check (phase in ('','instant','1','2','3')),
  body text not null,
  hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (firm_id, user_email)
);
`;

/** Invented firms, loaded only into the local file database so there is something to look at. */
export const SAMPLE = `
insert into firms (slug,name,website_url,description,country,founded_year,markets,platforms,profit_split,max_allocation,payout_frequency,payout_methods,news_trading,ea_trading,weekend_holding) values
('sample-northgate','Northgate (sample)','https://example.com','Sample firm. Replace this with a real listing from the admin console.','United Kingdom',2019,'{Forex,Crypto}','{MT5,cTrader}',80,400000,'Every 14 days','Bank transfer, crypto','Restricted','Allowed','Allowed'),
('sample-kestrel','Kestrel Capital (sample)','https://example.com','Sample firm. Replace this with a real listing from the admin console.','United Arab Emirates',2022,'{Forex}','{MT4,MT5}',90,200000,'Weekly','Crypto','Allowed','Allowed','Not allowed'),
('sample-ironbark','Ironbark Futures (sample)','https://example.com','Sample firm. Replace this with a real listing from the admin console.','United States',2021,'{Futures}','{NinjaTrader,Tradovate}',90,150000,'On request','Bank transfer','Allowed','Not allowed','Not allowed'),
('sample-meridian','Meridian Traders (sample)','https://example.com','Sample firm. Replace this with a real listing from the admin console.','Czech Republic',2016,'{Forex,Crypto}','{MT5,DXtrade}',85,600000,'Monthly','Bank transfer, card','Restricted','Allowed','Allowed'),
('sample-lowtide','Lowtide (sample)','https://example.com','Sample firm. Replace this with a real listing from the admin console.','Australia',2023,'{Crypto,Perps}','{Bybit}',75,100000,'Every 7 days','Crypto','Allowed','Allowed','Allowed');
insert into challenges (firm_id,name,phase,account_size,price,profit_target,daily_loss,max_loss) values
(1,'Standard','2',10000,99,'8% / 5%',5,10),(1,'Standard','2',50000,299,'8% / 5%',5,10),(1,'Standard','2',100000,499,'8% / 5%',5,10),(1,'Direct','1',50000,319,'10%',4,6),
(2,'Express','1',10000,89,'9%',3,6),(2,'Express','1',50000,279,'9%',3,6),(2,'Instant','instant',10000,349,'None',3,5),(2,'Classic','2',50000,259,'8% / 4%',4,8),
(3,'Core','1',50000,165,'6%',2,4),(3,'Core','1',100000,325,'6%',2,4),
(4,'Classic','2',50000,345,'10% / 5%',5,10),(4,'Classic','2',100000,540,'10% / 5%',5,10),(4,'Starter','3',50000,210,'6% / 6% / 6%',4,8),
(5,'Instant','instant',10000,399,'None',3,6),(5,'Instant','instant',50000,1450,'None',3,6);
insert into promo_codes (firm_id,code,discount,details,url) values
(1,'SAMPLE10','10% off','Sample code, applies to every challenge.','https://example.com'),
(3,'SAMPLE25','25% off','Sample code, first purchase only.','https://example.com');
insert into free_accounts (firm_id,title,account_size,phase,details,how_to_claim,url) values
(2,'Free 1-step account',10000,'1','Sample listing for a free challenge account.','Create an account with the firm, then use the link to enter.','https://example.com');
`;
