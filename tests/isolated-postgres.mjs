if (process.env.TORO_SQL_TEST_ISOLATED_POSTGRES !== "1")
  throw Error("Explicit disposable PostgreSQL QA opt-in required");
if (!process.env.TORO_SQL_TEST_PG_MODULE?.startsWith("file:"))
  throw Error("Pinned local pg QA module required");
const pg = await import(process.env.TORO_SQL_TEST_PG_MODULE);
export const { Client } = pg.default ?? pg;
const port = Number(process.env.TORO_SQL_TEST_PG_PORT ?? 5432);
if (!Number.isSafeInteger(port) || port < 1024 || port > 65535)
  throw Error("Invalid isolated PostgreSQL port");
export const connection = {
  host: "127.0.0.1", port,
  user: process.env.TORO_SQL_TEST_PG_USER ?? "postgres",
  password: process.env.TORO_SQL_TEST_PG_PASSWORD,
  connectionTimeoutMillis: 5000,
};
