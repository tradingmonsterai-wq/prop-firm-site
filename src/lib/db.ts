import "server-only";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { SAMPLE, SCHEMA } from "./schema";

type Query = <T>(sql: string, params?: unknown[]) => Promise<T[]>;
type Db = { query: Query; transaction: <R>(run: (query: Query) => Promise<R>) => Promise<R> };

async function connectPostgres(url: string): Promise<Db> {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: url, max: 5 });
  const db: Db = {
    query: async (sql, params) => (await pool.query(sql, params)).rows,
    transaction: async (run) => {
      const client = await pool.connect();
      try {
        await client.query("begin");
        const result = await run(async (sql, params) => (await client.query(sql, params)).rows);
        await client.query("commit");
        return result;
      } catch (error) {
        await client.query("rollback");
        throw error;
      } finally {
        client.release();
      }
    },
  };
  // The lock stops two server instances from creating the tables at the same moment.
  await db.transaction(async (query) => {
    await query("select pg_advisory_xact_lock(724001)");
    await query(SCHEMA);
  });
  return db;
}

async function connectLocalFile(): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = path.join(process.cwd(), ".data", "db");
  mkdirSync(dir, { recursive: true });
  const lite = await PGlite.create(dir);
  const existing = await lite.query("select 1 from pg_tables where tablename = 'firms'");
  await lite.exec(SCHEMA);
  if (existing.rows.length === 0) await lite.exec(SAMPLE);
  return {
    query: async <T,>(sql: string, params?: unknown[]) => (await lite.query<T>(sql, params)).rows,
    transaction: (run) =>
      lite.transaction((tx) =>
        run(async <T,>(sql: string, params?: unknown[]) => (await tx.query<T>(sql, params)).rows),
      ),
  };
}

const store = globalThis as unknown as { __db?: Promise<Db> };

export function db(): Promise<Db> {
  if (!store.__db) {
    const url = process.env.DATABASE_URL;
    if (!url && process.env.NODE_ENV === "production") {
      throw new Error("DATABASE_URL is not set. The live site needs a Postgres database.");
    }
    store.__db = (url ? connectPostgres(url) : connectLocalFile()).catch((error) => {
      store.__db = undefined;
      throw error;
    });
  }
  return store.__db;
}

export const query: Query = async (sql, params) => (await db()).query(sql, params);
