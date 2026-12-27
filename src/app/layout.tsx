import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import { NavLink, SignIn, SignOut } from "@/components/client";
import { currentUser, devLogin, googleReady } from "@/lib/auth";
import { SITE_NAME } from "@/lib/site";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font" });

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { default: `${SITE_NAME}: compare prop firms by phase`, template: `%s | ${SITE_NAME}` },
  description: "Compare prop trading firms by challenge phase, price, rules and trader reviews.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <header className="site-header">
          <div className="wrap">
            <Link href="/" className="brand">{SITE_NAME}</Link>
            <nav aria-label="Main">
              <NavLink href="/" exact>Directory</NavLink>
              <NavLink href="/compare">Compare</NavLink>
              <NavLink href="/promo-codes">Promo codes</NavLink>
              <NavLink href="/free-accounts">Free accounts</NavLink>
              <NavLink href="/dispute-desk">Dispute desk <small>Soon</small></NavLink>
            </nav>
            <div className="account">
              {user?.isAdmin && <NavLink href="/admin">Admin</NavLink>}
              {user ? <SignOut /> : (googleReady || devLogin) && <SignIn google={googleReady} dev={devLogin} className="button small" />}
            </div>
          </div>
        </header>
        <main id="main" className="wrap">{children}</main>
        <footer className="site-footer">
          <div className="wrap">
            <strong>{SITE_NAME}</strong>
            <p>Prices and rules change. Check the firm&apos;s own site before you buy.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
