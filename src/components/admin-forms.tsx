"use client";

import Link from "next/link";
import { startTransition, useActionState, useState, type FormEvent } from "react";
import { saveFirm, saveFreeAccount, savePromo } from "@/app/actions";
import type { FormState } from "@/lib/form";
import {
  MARKETS, PHASES, PHASE_LABEL, RULES, type Challenge, type Firm, type FreeAccount, type PromoCode,
} from "@/lib/types";
import { Message } from "./client";

type Action = (state: FormState, form: FormData) => Promise<FormState>;

/** Submits by hand because React clears a form after its action runs, which would lose the entries on an error. */
function useSave(action: Action) {
  const [state, run, pending] = useActionState(action, {});
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    startTransition(() => run(form));
  };
  return { state, pending, onSubmit };
}

function Field({ label, hint, ...input }: { label: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label>
      {label}
      <input {...input} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

function RuleField({ label, name, value }: { label: string; name: string; value?: string }) {
  return (
    <label>
      {label}
      <select name={name} defaultValue={value ?? ""}>
        <option value="">Not stated</option>
        {RULES.map((rule) => <option key={rule}>{rule}</option>)}
      </select>
    </label>
  );
}

function FormEnd({ state, pending, back, label }: { state: FormState; pending: boolean; back: string; label: string }) {
  return (
    <div className="form-end">
      <Message state={state} />
      <button className="button" disabled={pending}>{pending ? "Saving…" : label}</button>
      <Link href={back}>Cancel</Link>
    </div>
  );
}

type Row = Record<"name" | "phase" | "account_size" | "price" | "profit_target" | "daily_loss" | "max_loss", string> & {
  key: number;
};
const blank = (key: number): Row => ({
  key, name: "", phase: "1", account_size: "", price: "", profit_target: "", daily_loss: "", max_loss: "",
});

export function FirmForm({ firm, challenges = [] }: { firm?: Firm; challenges?: Challenge[] }) {
  const { state, pending, onSubmit } = useSave(saveFirm);
  const [next, setNext] = useState(challenges.length + 1);
  const [rows, setRows] = useState<Row[]>(() =>
    challenges.length
      ? challenges.map((item, key) => ({
          key,
          name: item.name,
          phase: item.phase,
          account_size: String(item.account_size),
          price: item.price?.toString() ?? "",
          profit_target: item.profit_target,
          daily_loss: item.daily_loss?.toString() ?? "",
          max_loss: item.max_loss?.toString() ?? "",
        }))
      : [],
  );
  const add = (from?: Row) => {
    setRows([...rows, from ? { ...from, key: next } : blank(next)]);
    setNext(next + 1);
  };
  const cell = (row: Row, field: keyof Omit<Row, "key">, label: string, placeholder = "") => (
    <td data-label={label}>
      <input
        aria-label={label} value={row[field]} placeholder={placeholder}
        onChange={(event) => setRows(rows.map((item) => (item.key === row.key ? { ...item, [field]: event.target.value } : item)))}
      />
    </td>
  );

  return (
    <form onSubmit={onSubmit} className="form">
      {firm && <input type="hidden" name="id" value={firm.id} />}
      <input type="hidden" name="challenges" value={JSON.stringify(rows)} />

      <h2>Firm</h2>
      <div className="grid">
        <Field label="Firm name" name="name" required maxLength={100} defaultValue={firm?.name} />
        <Field label="Page address" name="slug" defaultValue={firm?.slug} placeholder="made from the name" hint="Shown after /firms/" />
        <Field label="Website link" name="website_url" type="url" defaultValue={firm?.website_url} placeholder="https://" hint="Paste your affiliate link here if you have one" />
        <Field label="Logo link" name="logo_url" type="url" defaultValue={firm?.logo_url} placeholder="https://" hint="Leave empty to show the first letter" />
        <Field label="Country" name="country" defaultValue={firm?.country} />
        <Field label="Year founded" name="founded_year" inputMode="numeric" defaultValue={firm?.founded_year ?? ""} />
      </div>
      <label>
        Description
        <textarea name="description" rows={4} maxLength={3000} defaultValue={firm?.description} />
      </label>
      <fieldset className="checks">
        <legend>Markets</legend>
        {MARKETS.map((market) => (
          <label key={market}>
            <input type="checkbox" name="markets" value={market} defaultChecked={firm?.markets.includes(market)} />
            {market}
          </label>
        ))}
      </fieldset>
      <Field label="Platforms" name="platforms" defaultValue={firm?.platforms.join(", ")} placeholder="MT5, cTrader" hint="Separate with commas" />

      <h2>Payouts and rules</h2>
      <div className="grid">
        <Field label="Profit split (%)" name="profit_split" inputMode="decimal" defaultValue={firm?.profit_split ?? ""} />
        <Field label="Max allocation ($)" name="max_allocation" inputMode="numeric" defaultValue={firm?.max_allocation ?? ""} />
        <Field label="Payout frequency" name="payout_frequency" defaultValue={firm?.payout_frequency} placeholder="Every 14 days" />
        <Field label="Payout methods" name="payout_methods" defaultValue={firm?.payout_methods} placeholder="Bank transfer, crypto" />
        <RuleField label="News trading" name="news_trading" value={firm?.news_trading} />
        <RuleField label="Trading bots (EAs)" name="ea_trading" value={firm?.ea_trading} />
        <RuleField label="Holding over the weekend" name="weekend_holding" value={firm?.weekend_holding} />
      </div>

      <h2>Challenges</h2>
      <p className="muted">These decide where the firm appears in the phase filter. Add one row for each account size.</p>
      {rows.length > 0 && (
        <table className="edit-rows">
          <thead>
            <tr>
              <th>Name</th><th>Phase</th><th>Size ($)</th><th>Price ($)</th><th>Profit target</th>
              <th>Daily loss (%)</th><th>Max loss (%)</th><th><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key}>
                {cell(row, "name", "Name", "Standard")}
                <td data-label="Phase">
                  <select
                    aria-label="Phase" value={row.phase}
                    onChange={(event) => setRows(rows.map((item) => (item.key === row.key ? { ...item, phase: event.target.value } : item)))}
                  >
                    {PHASES.map((phase) => <option key={phase} value={phase}>{PHASE_LABEL[phase]}</option>)}
                  </select>
                </td>
                {cell(row, "account_size", "Size ($)", "50000")}
                {cell(row, "price", "Price ($)", "299")}
                {cell(row, "profit_target", "Profit target", "8% / 5%")}
                {cell(row, "daily_loss", "Daily loss (%)", "5")}
                {cell(row, "max_loss", "Max loss (%)", "10")}
                <td className="row-actions">
                  <button type="button" className="link-button" onClick={() => add(row)}>Copy</button>
                  <button type="button" className="link-button danger" onClick={() => setRows(rows.filter((item) => item.key !== row.key))}>Remove</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <button type="button" className="button quiet" onClick={() => add()}>Add a challenge</button>

      <label className="check">
        <input type="checkbox" name="published" defaultChecked={firm?.published ?? true} />
        Show this firm on the site
      </label>
      <FormEnd state={state} pending={pending} back="/admin" label="Save firm" />
    </form>
  );
}

type Option = { id: number; name: string };
function FirmSelect({ firms, value }: { firms: Option[]; value?: number }) {
  return (
    <label>
      Firm
      <select name="firm_id" required defaultValue={value ?? ""}>
        <option value="" disabled>Choose a firm</option>
        {firms.map((firm) => <option key={firm.id} value={firm.id}>{firm.name}</option>)}
      </select>
    </label>
  );
}

export function PromoForm({ firms, promo }: { firms: Option[]; promo?: PromoCode }) {
  const { state, pending, onSubmit } = useSave(savePromo);
  return (
    <form onSubmit={onSubmit} className="form">
      {promo && <input type="hidden" name="id" value={promo.id} />}
      <div className="grid">
        <FirmSelect firms={firms} value={promo?.firm_id} />
        <Field label="Code" name="code" required maxLength={60} defaultValue={promo?.code} />
        <Field label="Discount" name="discount" required maxLength={60} defaultValue={promo?.discount} placeholder="20% off" />
        <Field label="Expiry date" name="expires_on" type="date" defaultValue={promo?.expires_on ?? ""} hint="Leave empty if it has no end date" />
        <Field label="Offer link" name="url" type="url" defaultValue={promo?.url} placeholder="https://" />
      </div>
      <label>
        Details
        <textarea name="details" rows={3} maxLength={500} defaultValue={promo?.details} placeholder="Which challenges it works on, any limits" />
      </label>
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={promo?.active ?? true} />
        Show this code on the site
      </label>
      <FormEnd state={state} pending={pending} back="/admin/promo-codes" label="Save code" />
    </form>
  );
}

export function FreeAccountForm({ firms, offer }: { firms: Option[]; offer?: FreeAccount }) {
  const { state, pending, onSubmit } = useSave(saveFreeAccount);
  return (
    <form onSubmit={onSubmit} className="form">
      {offer && <input type="hidden" name="id" value={offer.id} />}
      <div className="grid">
        <FirmSelect firms={firms} value={offer?.firm_id} />
        <Field label="Title" name="title" required maxLength={120} defaultValue={offer?.title} placeholder="Free $10K 1-step account" />
        <Field label="Account size ($)" name="account_size" inputMode="numeric" defaultValue={offer?.account_size ?? ""} />
        <label>
          Phase
          <select name="phase" defaultValue={offer?.phase ?? ""}>
            <option value="">Not stated</option>
            {PHASES.map((phase) => <option key={phase} value={phase}>{PHASE_LABEL[phase]}</option>)}
          </select>
        </label>
        <Field label="End date" name="ends_on" type="date" defaultValue={offer?.ends_on ?? ""} hint="Leave empty if it has no end date" />
        <Field label="Claim link" name="url" type="url" defaultValue={offer?.url} placeholder="https://" />
      </div>
      <label>
        Details
        <textarea name="details" rows={3} maxLength={1000} defaultValue={offer?.details} />
      </label>
      <label>
        How to claim
        <textarea name="how_to_claim" rows={3} maxLength={1000} defaultValue={offer?.how_to_claim} />
      </label>
      <label className="check">
        <input type="checkbox" name="active" defaultChecked={offer?.active ?? true} />
        Show this offer on the site
      </label>
      <FormEnd state={state} pending={pending} back="/admin/free-accounts" label="Save free account" />
    </form>
  );
}
