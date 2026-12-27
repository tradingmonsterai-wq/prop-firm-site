import type { Metadata } from "next";
import { NavLink, SignIn } from "@/components/client";
import { Empty } from "@/components/ui";
import { currentUser, devLogin, googleReady } from "@/lib/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  if (!user) {
    return <Empty title="Admin console"><p>Sign in with an admin account to continue.</p><SignIn google={googleReady} dev={devLogin} /></Empty>;
  }
  if (!user.isAdmin) {
    return <Empty title="No admin access"><p>{user.email} is not on the admin list. Add it to ADMIN_EMAILS in the site settings.</p></Empty>;
  }
  return (
    <div className="admin">
      <nav aria-label="Admin" className="admin-nav">
        <NavLink href="/admin" exact also="/admin/firms/">Firms</NavLink>
        <NavLink href="/admin/promo-codes">Promo codes</NavLink>
        <NavLink href="/admin/free-accounts">Free accounts</NavLink>
        <NavLink href="/admin/reviews">Reviews</NavLink>
      </nav>
      {children}
    </div>
  );
}
