import { PromoForm } from "@/components/admin-forms";
import { firmOptions } from "@/lib/data";
import { isAdmin } from "@/lib/guard";

export default async function NewPromo() {
  if (!(await isAdmin())) return null;
  return <><h1>Add promo code</h1><PromoForm firms={await firmOptions()} /></>;
}
