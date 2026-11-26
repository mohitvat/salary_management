// Database connection.
import postgres from "postgres";

export type Sql = ReturnType<typeof createSql>;
type Types = Sql extends postgres.Sql<infer T> ? T : never;
export type Db = Sql | postgres.TransactionSql<Types>;

export function createSql(databaseUrl: string, opts: { quiet?: boolean } = {}) {
  return postgres(databaseUrl, {
    onnotice: opts.quiet ? () => {} : undefined,
    max: 5,
    prepare: !databaseUrl.includes(":6543"),
    ssl: /localhost|127\.0\.0\.1/.test(databaseUrl) ? false : "require",
    types: {
      bigint: { to: 20, from: [20], serialize: (x: number) => String(x), parse: (x: string) => Number(x) },
      numeric: { to: 1700, from: [1700], serialize: (x: number) => String(x), parse: (x: string) => Number(x) },
      date: { to: 1082, from: [1082], serialize: (x: string) => x, parse: (x: string) => x },
    },
    transform: postgres.camel,
  });
}
