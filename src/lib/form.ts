import { isPhase, type Challenge, type Phase } from "./types";

export type FormState = { error?: string; ok?: string };

export class InputError extends Error {}

export const text = (form: FormData, key: string, max = 300) => {
  const value = String(form.get(key) ?? "").trim();
  if (value.length > max) throw new InputError(`Keep "${key.replaceAll("_", " ")}" under ${max} characters.`);
  return value;
};

export const required = (form: FormData, key: string, label: string, max = 300) => {
  const value = text(form, key, max);
  if (!value) throw new InputError(`${label} is required.`);
  return value;
};

export function toNumber(raw: unknown, label: string, max: number, whole = false): number | null {
  if (raw == null || String(raw).trim() === "") return null;
  const value = Number(String(raw).replace(/[$,%\s]/g, ""));
  if (!Number.isFinite(value) || value < 0 || value > max || (whole && !Number.isInteger(value))) {
    throw new InputError(`${label} must be a ${whole ? "whole " : ""}number from 0 to ${max.toLocaleString("en-US")}.`);
  }
  return value;
}

/** Only web links are accepted, so a saved link can never run script when it is clicked. */
export function link(form: FormData, key: string, label: string) {
  const value = text(form, key, 1000);
  if (!value) return "";
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url.href;
  } catch {}
  throw new InputError(`${label} must be a full link that starts with https://`);
}

export function date(form: FormData, key: string, label: string) {
  const value = text(form, key, 10);
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) {
    throw new InputError(`${label} is not a valid date.`);
  }
  return value;
}

export const phaseOrBlank = (form: FormData): Phase | "" => {
  const value = form.get("phase");
  return isPhase(value) ? value : "";
};

export function challenges(form: FormData): Omit<Challenge, "id">[] {
  let rows: unknown;
  try {
    rows = JSON.parse(String(form.get("challenges") || "[]"));
  } catch {
    throw new InputError("The challenge list could not be read. Reload the page and try again.");
  }
  if (!Array.isArray(rows) || rows.length > 200) throw new InputError("Add up to 200 challenges per firm.");
  return rows.map((row: Record<string, unknown>, index) => {
    const label = `Challenge ${index + 1}`;
    const accountSize = toNumber(row.account_size, `${label} account size`, 100_000_000, true);
    if (!accountSize) throw new InputError(`${label} needs an account size.`);
    if (!isPhase(row.phase)) throw new InputError(`${label} needs a phase.`);
    return {
      name: String(row.name ?? "").trim().slice(0, 100),
      phase: row.phase,
      account_size: accountSize,
      price: toNumber(row.price, `${label} price`, 1_000_000),
      profit_target: String(row.profit_target ?? "").trim().slice(0, 60),
      daily_loss: toNumber(row.daily_loss, `${label} daily loss`, 100),
      max_loss: toNumber(row.max_loss, `${label} max loss`, 100),
    };
  });
}

export const slugify = (value: string) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
