import "server-only";
import { currentUser } from "./auth";

/** Each admin page calls this itself, because Next.js can render a page without re-running its layout. */
export const isAdmin = async () => Boolean((await currentUser())?.isAdmin);

export const pageId = (value: string) => (/^\d{1,9}$/.test(value) ? Number(value) : 0);
