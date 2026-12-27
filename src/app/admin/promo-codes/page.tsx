import Link from "next/link";
import { DeleteButton } from "@/components/client";
import { Empty } from "@/components/ui";
import { allPromos } from "@/lib/data";
import { day } from "@/lib/format";
import { isAdmin } from "@/lib/guard";

export default async function AdminPromos({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  if (!(await isAdmin())) return null;
  const [promos, { saved }] = await Promise.all([allPromos(), searchParams]);
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <div className="admin-head"><h1>Promo codes</h1><Link href="/admin/promo-codes/new" className="button">Add code</Link></div>
      {saved && <p className="message ok" role="status">Saved.</p>}
      {promos.length === 0 ? <Empty title="No promo codes yet"><p>Add a firm first, then its code.</p></Empty> : (
        <div className="scroll"><table>
          <thead><tr><th>Code</th><th>Firm</th><th>Discount</th><th>Ends</th><th>On site</th><th>Actions</th></tr></thead>
          <tbody>
            {promos.map((promo) => (
              <tr key={promo.id}>
                <th scope="row">{promo.code}</th><td>{promo.firm_name}</td><td>{promo.discount}</td>
                <td>{promo.expires_on ? day(promo.expires_on) : "No end date"}</td>
                <td>{!promo.active ? "Hidden" : promo.expires_on && promo.expires_on < today ? "Expired" : "Shown"}</td>
                <td className="row-actions">
                  <Link href={`/admin/promo-codes/${promo.id}`} aria-label={`Edit ${promo.code}`}>Edit</Link>
                  <DeleteButton kind="promo" id={promo.id} name={promo.code} />
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  );
}
