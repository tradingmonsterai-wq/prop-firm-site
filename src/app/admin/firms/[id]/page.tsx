import { notFound } from "next/navigation";
import { FirmForm } from "@/components/admin-forms";
import { challengesFor, firmById } from "@/lib/data";
import { isAdmin, pageId } from "@/lib/guard";

export default async function EditFirm({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) return null;
  const firm = await firmById(pageId((await params).id));
  if (!firm) notFound();
  return <><h1>Edit {firm.name}</h1><FirmForm firm={firm} challenges={await challengesFor(firm.id)} /></>;
}
