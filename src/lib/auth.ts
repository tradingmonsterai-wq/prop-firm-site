import "server-only";
import { getServerSession, type NextAuthOptions } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";

export const googleReady = Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
export const devLogin = process.env.NODE_ENV === "development" && process.env.DEV_LOGIN === "1";

const providers: NextAuthOptions["providers"] = [];
if (googleReady) {
  providers.push(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  );
}
if (devLogin) {
  providers.push(
    Credentials({
      id: "dev",
      name: "Local test login",
      credentials: { email: { label: "Email", type: "email" } },
      authorize: async (input) =>
        input?.email ? { id: input.email, email: input.email, name: input.email.split("@")[0] } : null,
    }),
  );
}

export const authOptions: NextAuthOptions = {
  providers,
  session: { strategy: "jwt" },
  callbacks: {
    signIn: ({ account, profile }) =>
      account?.provider !== "google" ||
      (profile as { email_verified?: boolean } | undefined)?.email_verified === true,
  },
};

const admins = () =>
  (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);

export async function currentUser() {
  const user = (await getServerSession(authOptions))?.user;
  if (!user?.email) return null;
  const email = user.email.toLowerCase();
  return { email, name: user.name?.trim() || "Trader", isAdmin: admins().includes(email) };
}

export async function requireAdmin() {
  const user = await currentUser();
  if (!user?.isAdmin) throw new Error("Admin access required");
  return user;
}
