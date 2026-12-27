import Link from "next/link";
import { DeleteButton } from "@/components/client";
import { Empty, PhaseTag } from "@/components/ui";
import { listAllFirms } from "@/lib/data";
import { isAdmin } from "@/lib/guard";
import { PHASES } from "@/lib/types";

export default async function AdminFirms({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  if (!(await isAdmin())) return null;
  const [firms, { saved }] = await Promise.all([listAllFirms(), searchParams]);
  return (
    <>
      <div className="admin-head"><h1>Firms</h1><Link href="/admin/firms/new" className="button">Add firm</Link></div>
      {saved && <p className="message ok" role="status">Saved.</p>}
      {firms.length === 0 ? <Empty title="No firms yet"><p>Add your first firm to start the directory.</p></Empty> : (
        <div className="scroll"><table>
          <thead><tr><th>Name</th><th>Phases</th><th className="num">Reviews</th><th>On site</th><th>Actions</th></tr></thead>
          <tbody>
            {firms.map((firm) => (
              <tr key={firm.id}>
                <th scope="row">{firm.name}</th>
                <td><span className="tags">{PHASES.filter((p) => firm.phases.includes(p)).map((p) => <PhaseTag key={p} phase={p} />)}</span></td>
                <td className="num">{firm.review_count}</td>
                <td>{firm.published ? "Shown" : <span className="muted">Hidden</span>}</td>
                <td className="row-actions">
                  <Link href={`/admin/firms/${firm.id}`} aria-label={`Edit ${firm.name}`}>Edit</Link>
                  <DeleteButton kind="firm" id={firm.id} name={firm.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
      )}
    </>
  );
}
