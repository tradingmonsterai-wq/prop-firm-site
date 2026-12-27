"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { currentUser, requireAdmin } from "@/lib/auth";
import { db, query } from "@/lib/db";
import {
  InputError, challenges, date, link, phaseOrBlank, required, slugify, text, toNumber, type FormState,
} from "@/lib/form";
import { RULES } from "@/lib/types";

const refresh = () => revalidatePath("/", "layout");
const idOf = (form: FormData) => {
  const id = Number(form.get("id"));
  return Number.isInteger(id) && id > 0 ? id : null;
};
const problem = (error: unknown): FormState => {
  if (error instanceof InputError) return { error: error.message };
  const code = (error as { code?: string }).code;
  if (code === "23505") return { error: "Another firm already uses that page address. Choose a different one." };
  if (code === "23503") return { error: "That firm no longer exists. Reload the page and pick another." };
  console.error(error);
  return { error: "That could not be saved. Try again in a moment." };
};
const rule = (form: FormData, key: string) => {
  const value = text(form, key);
  return RULES.includes(value) ? value : "";
};
const list = (values: string[]) => [...new Set(values.map((value) => value.trim()).filter(Boolean))].slice(0, 30);

export async function saveReview(_: FormState, form: FormData): Promise<FormState> {
  const user = await currentUser();
  if (!user) return { error: "Sign in with Google to post a review." };
  try {
    const firmId = Number(form.get("firm_id"));
    const rating = Number(form.get("rating"));
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) throw new InputError("Pick a star rating.");
    const body = required(form, "body", "Your review", 3000);
    if (body.length < 20) throw new InputError("Write at least 20 characters so the review is useful.");
    const saved = await query(
      `insert into reviews (firm_id, user_email, user_name, rating, phase, body)
       select id, $2, $3, $4, $5, $6 from firms where id = $1 and published
       on conflict (firm_id, user_email) do update
       set user_name = excluded.user_name, rating = excluded.rating, phase = excluded.phase,
           body = excluded.body, updated_at = now()
       returning id`,
      [firmId, user.email, user.name.slice(0, 80), rating, phaseOrBlank(form), body],
    );
    if (saved.length === 0) throw new InputError("That firm is no longer listed.");
  } catch (error) {
    return problem(error);
  }
  refresh();
  return { ok: "Your review is saved." };
}

export async function saveFirm(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  try {
    const id = idOf(form);
    const name = required(form, "name", "Firm name", 100);
    const slug = slugify(text(form, "slug", 100) || name);
    if (!slug) throw new InputError("The page address needs at least one letter or number.");
    const rows = challenges(form);
    const values = [
      slug, name, link(form, "logo_url", "Logo link"), link(form, "website_url", "Website link"),
      text(form, "description", 3000), text(form, "country", 100),
      toNumber(form.get("founded_year"), "Year founded", 2100, true),
      list(form.getAll("markets").map(String)), list(text(form, "platforms", 500).split(",")),
      toNumber(form.get("profit_split"), "Profit split", 100),
      toNumber(form.get("max_allocation"), "Max allocation", 1_000_000_000, true),
      text(form, "payout_frequency", 100), text(form, "payout_methods", 300),
      rule(form, "news_trading"), rule(form, "ea_trading"), rule(form, "weekend_holding"),
      form.get("published") === "on",
    ];
    const columns = [
      "slug", "name", "logo_url", "website_url", "description", "country", "founded_year", "markets",
      "platforms", "profit_split", "max_allocation", "payout_frequency", "payout_methods",
      "news_trading", "ea_trading", "weekend_holding", "published",
    ];
    await (await db()).transaction(async (run) => {
      const saved = id
        ? await run<{ id: number }>(
            `update firms set ${columns.map((column, i) => `${column} = $${i + 1}`).join(", ")}
             where id = $${columns.length + 1} returning id`,
            [...values, id],
          )
        : await run<{ id: number }>(
            `insert into firms (${columns.join(", ")}) values (${columns.map((_, i) => `$${i + 1}`).join(", ")}) returning id`,
            values,
          );
      if (saved.length === 0) throw new InputError("This firm was deleted. Go back to the list.");
      const firmId = saved[0].id;
      await run("delete from challenges where firm_id = $1", [firmId]);
      for (const row of rows) {
        await run(
          `insert into challenges (firm_id, name, phase, account_size, price, profit_target, daily_loss, max_loss)
           values ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [firmId, row.name, row.phase, row.account_size, row.price, row.profit_target, row.daily_loss, row.max_loss],
        );
      }
    });
  } catch (error) {
    return problem(error);
  }
  refresh();
  redirect("/admin?saved=1");
}

export async function savePromo(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  try {
    const id = idOf(form);
    const values = [
      Number(required(form, "firm_id", "Firm")), required(form, "code", "Code", 60),
      required(form, "discount", "Discount", 60), text(form, "details", 500),
      link(form, "url", "Offer link"), date(form, "expires_on", "Expiry date"), form.get("active") === "on",
    ];
    if (id) {
      await query(
        `update promo_codes set firm_id=$1, code=$2, discount=$3, details=$4, url=$5, expires_on=$6, active=$7 where id=$8`,
        [...values, id],
      );
    } else {
      await query(
        `insert into promo_codes (firm_id, code, discount, details, url, expires_on, active) values ($1,$2,$3,$4,$5,$6,$7)`,
        values,
      );
    }
  } catch (error) {
    return problem(error);
  }
  refresh();
  redirect("/admin/promo-codes?saved=1");
}

export async function saveFreeAccount(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  try {
    const id = idOf(form);
    const values = [
      Number(required(form, "firm_id", "Firm")), required(form, "title", "Title", 120),
      toNumber(form.get("account_size"), "Account size", 100_000_000, true), phaseOrBlank(form),
      text(form, "details", 1000), text(form, "how_to_claim", 1000), link(form, "url", "Claim link"),
      date(form, "ends_on", "End date"), form.get("active") === "on",
    ];
    if (id) {
      await query(
        `update free_accounts set firm_id=$1, title=$2, account_size=$3, phase=$4, details=$5, how_to_claim=$6, url=$7, ends_on=$8, active=$9 where id=$10`,
        [...values, id],
      );
    } else {
      await query(
        `insert into free_accounts (firm_id, title, account_size, phase, details, how_to_claim, url, ends_on, active)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
        values,
      );
    }
  } catch (error) {
    return problem(error);
  }
  refresh();
  redirect("/admin/free-accounts?saved=1");
}

const TABLES = { firm: "firms", promo: "promo_codes", free: "free_accounts", review: "reviews" } as const;

export async function removeItem(form: FormData) {
  await requireAdmin();
  const kind = String(form.get("kind"));
  const id = idOf(form);
  if (!id || !Object.hasOwn(TABLES, kind)) return;
  await query(`delete from ${TABLES[kind as keyof typeof TABLES]} where id = $1`, [id]);
  refresh();
}

export async function setReviewHidden(form: FormData) {
  await requireAdmin();
  await query("update reviews set hidden = $2 where id = $1", [idOf(form), form.get("hidden") === "1"]);
  refresh();
}
