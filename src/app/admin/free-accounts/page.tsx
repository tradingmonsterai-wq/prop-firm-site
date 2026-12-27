import Link from "next/link";
import { DeleteButton } from "@/components/client";
import { Empty } from "@/components/ui";
import { allFreeAccounts } from "@/lib/data";
import { day, size } from "@/lib/format";
import { isAdmin } from "@/lib/guard";

export default async function AdminFree({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  if (!(await isAdmin())) return null;
  const [offers, { saved }] = await Promise.all([allFreeAccounts(), searchParams]);
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <div className="admin-head"><h1>Free accounts</h1><Link href="/admin/free-accounts/new" className="button">Add free account</Link></div>
      {saved && <p className="message ok" role="status">Saved.</p>}
      {offers.length === 0 ? <Empty title="No free accounts yet"><p>Add a firm first, then its offer.</p></Empty> : (
        <div className="scroll"><table>
          <thead><tr><th>Title</th><th>Firm</th><th className="num">Size</th><th>Ends</th><th>On site</th><th>Actions</th></tr></thead>
          <tbody>
            {offers.map((offer) => (
              <tr key={offer.id}>
                <th scope="row">{offer.title}</th><td>{offer.firm_name}</td><td className="num">{size(offer.account_size)}</td>
                <td>{offer.ends_on ? day(offer.ends_on) : "No end date"}</td>
                <td>{!offer.active ? "Hidden" : offer.ends_on && offer.ends_on < today ? "Ended" : "Shown"}</td>
                <td className="row-actions">
                  <Link href={`/admin/free-accounts/${offer.id}`} aria-label={`Edit ${offer.title}`}>Edit</Link>
                  <DeleteButton kind="free" id={offer.id} name={offer.title} />
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  );
}
