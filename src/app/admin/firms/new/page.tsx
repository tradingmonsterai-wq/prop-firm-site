import { FirmForm } from "@/components/admin-forms";
import { isAdmin } from "@/lib/guard";

export default async function NewFirm() {
  if (!(await isAdmin())) return null;
  return <><h1>Add firm</h1><FirmForm /></>;
}
