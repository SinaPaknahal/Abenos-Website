import { createHash } from "node:crypto";
import pg from "pg";

// Run during a Production build with the two temporary recovery hashes set.
const accounts = [
  ["admin", "SUPER_ADMIN", process.env.ABNOOS_RECOVERY_ADMIN_HASH],
  ["seo.specialist", "SEO_SPECIALIST", process.env.ABNOOS_RECOVERY_SEO_HASH],
];

if (process.env.VERCEL_ENV === "production" && accounts.some(([, , hash]) => hash)) {
  if (accounts.some(([, , hash]) => !/^[a-f0-9]{32}:[a-f0-9]{128}$/.test(hash ?? ""))) {
    throw new Error("Both staff recovery hashes are required");
  }
  if (!process.env.DATABASE_URL) throw new Error("Production database is unavailable");

  const recoveryId = createHash("sha256").update(accounts.map(([, , hash]) => hash).join("\n")).digest("hex");
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10000 });
  try {
    await client.connect();
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(128304371)");
    const previous = await client.query(
      "SELECT 1 FROM abnoos_audit WHERE action = 'staff.recovery' AND resource = $1",
      [recoveryId],
    );
    if (!previous.rowCount) {
      for (const [username, role, hash] of accounts) {
        const account = await client.query(
          `INSERT INTO abnoos_staff (username, role, password_hash) VALUES ($1, $2, $3)
           ON CONFLICT (username) DO UPDATE SET password_hash = EXCLUDED.password_hash
           WHERE abnoos_staff.role = EXCLUDED.role AND abnoos_staff.active`,
          [username, role, hash],
        );
        if (account.rowCount !== 1) throw new Error("Account role or status prevents recovery");
        await client.query("DELETE FROM abnoos_staff_sessions WHERE username = $1", [username]);
        await client.query("DELETE FROM abnoos_login_attempts WHERE username = $1", [username]);
      }
      await client.query(
        "INSERT INTO abnoos_audit (actor, action, resource) VALUES ('production-build', 'staff.recovery', $1)",
        [recoveryId],
      );
    }
    await client.query("COMMIT");
    console.log("Staff recovery verified on the configured production database");
  } catch {
    throw new Error("Production staff recovery could not be completed");
  } finally {
    await client.end();
  }
}
