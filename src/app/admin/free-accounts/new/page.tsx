import { FreeAccountForm } from "@/components/admin-forms";
import { firmOptions } from "@/lib/data";
import { isAdmin } from "@/lib/guard";

export default async function NewFreeAccount() {
  if (!(await isAdmin())) return null;
  return <><h1>Add free account</h1><FreeAccountForm firms={await firmOptions()} /></>;
}
