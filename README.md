# Prop firm comparison site

Directory with a phase filter, firm vs firm compare, Google-account reviews, promo codes, free accounts, a
"coming soon" dispute desk, and an admin console at `/admin`.

Built with Next.js, Postgres and NextAuth.

## Run it on your computer

Needs Node.js 20.9 or newer.

1. `npm install`
2. Copy `.env.example` to `.env.local`. Set `NEXTAUTH_SECRET` to any text, `ADMIN_EMAILS` to an email, and `DEV_LOGIN="1"`.
3. `npm run dev`, then open http://localhost:3000

With `DATABASE_URL` empty it uses a file database in `.data/` with five invented sample firms. `DEV_LOGIN` lets you
sign in by typing an email. Neither works in production.

## Put it live

1. Create a Postgres database (Neon, Supabase or any other host) and copy its connection string.
2. In Google Cloud Console, create an OAuth client ID of type "Web application". Add
   `https://your-domain/api/auth/callback/google` as an authorised redirect URI, and publish the consent screen.
3. Deploy to a Next.js host such as Vercel, and set every variable in `.env.example` except `DEV_LOGIN`.

Tables are created on the first visit. The live database starts empty, so no sample firms appear there.

## Good to know

- Only the Google accounts in `ADMIN_EMAILS` can open `/admin`. Each admin save and delete checks this again.
- A person can have one review per firm. Posting again edits it. Reviews go live at once, and an admin can hide or delete them.
- Deleting a firm also deletes its challenges, codes, free accounts and reviews. Untick "Show this firm on the site" to hide it instead.
- Promo codes and free accounts leave the site by themselves after their end date.
