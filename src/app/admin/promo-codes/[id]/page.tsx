import { notFound } from "next/navigation";
import { PromoForm } from "@/components/admin-forms";
import { firmOptions, promoById } from "@/lib/data";
import { isAdmin, pageId } from "@/lib/guard";

export default async function EditPromo({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return null;
  const promo = await promoById(pageId((await params).id));
  if (!promo) notFound();
  return <><h1>Edit {promo.code}</h1><PromoForm firms={await firmOptions()} promo={promo} /></>;
}
