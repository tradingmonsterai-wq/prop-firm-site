import { notFound } from "next/navigation";
import { FreeAccountForm } from "@/components/admin-forms";
import { firmOptions, freeAccountById } from "@/lib/data";
import { isAdmin, pageId } from "@/lib/guard";

export default async function EditFreeAccount({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return null;
  const offer = await freeAccountById(pageId((await params).id));
  if (!offer) notFound();
  return <><h1>Edit {offer.title}</h1><FreeAccountForm firms={await firmOptions()} offer={offer} /></>;
}
