import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { database, databaseConfigured } from "@/site/catalogue.server";
import type { Role } from "./permissions";

export const SESSION_COOKIE = "abnoos-staff";
const SESSION_SECONDS = 3600;
const derive = promisify(scrypt);
const digest = (token: string) => createHash("sha256").update(token).digest("hex");
type Staff = { username: string; role: Exclude<Role, "CUSTOMER"> };

export async function currentStaff(): Promise<Staff | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token) || !databaseConfigured()) return null;
  const { rows } = await database().query<Staff>(
    `SELECT u.username, u.role FROM abnoos_staff_sessions s JOIN abnoos_staff u USING (username)
     WHERE s.token_hash = $1 AND s.expires_at > now() AND u.active`, [digest(token)]
  );
  return rows[0] ?? null;
}

export async function signInStaff(username: string, password: string) {
  if (!databaseConfigured() || !/^[a-z][a-z0-9.]{2,63}$/.test(username) || password.length > 256) return false;
  const db = database();
  const { rows } = await db.query<Staff & { password_hash: string }>(
    "SELECT username, role, password_hash FROM abnoos_staff WHERE username = $1 AND active", [username]
  );
  const account = rows[0];
  if (!account) return false;
  if (!(await allowPasswordAttempt(username)) || !(await passwordMatches(password, account.password_hash))) return false;
  const token = randomBytes(32).toString("hex");
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const updated = await client.query(
      "UPDATE abnoos_staff SET last_login=now() WHERE username=$1 AND active AND password_hash=$2",
      [username, account.password_hash],
    );
    if (!updated.rowCount) {
      await client.query("ROLLBACK");
      return false;
    }
    await client.query("DELETE FROM abnoos_staff_sessions WHERE expires_at <= now()");
    await client.query("INSERT INTO abnoos_staff_sessions VALUES ($1, $2, now() + interval '1 hour')", [digest(token), username]);
    await client.query("DELETE FROM abnoos_login_attempts WHERE username=$1", [username]);
    await client.query("INSERT INTO abnoos_audit (actor,action,resource) VALUES ($1,'login',$1)", [username]);
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
  (await cookies()).set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: SESSION_SECONDS });
  return true;
}

async function allowPasswordAttempt(username: string) {
  const attempts = await database().query<{ attempts: number }>(
    `INSERT INTO abnoos_login_attempts VALUES ($1, 1, now()) ON CONFLICT (username) DO UPDATE
     SET attempts = CASE WHEN abnoos_login_attempts.window_start < now() - interval '15 minutes' THEN 1 ELSE least(abnoos_login_attempts.attempts + 1, 100) END,
     window_start = CASE WHEN abnoos_login_attempts.window_start < now() - interval '15 minutes' THEN now() ELSE abnoos_login_attempts.window_start END
     RETURNING attempts`, [username]
  );
  return attempts.rows[0].attempts <= 8;
}

async function passwordMatches(password: string, passwordHash: string) {
  const [salt, hash] = passwordHash.split(":");
  const actual = await derive(password, salt, 64) as Buffer;
  const expected = Buffer.from(hash, "hex");
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function changeOwnStaffPassword(current: string, next: string) {
  const staff = await currentStaff();
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!staff || !token) return "session";
  if (!current || current.length > 256 || next.length < 12 || next.length > 256 || !next.trim() || current === next) return "invalid";
  if (!(await allowPasswordAttempt(staff.username))) return "limit";

  const db = database();
  const result = await db.query<{ password_hash: string }>(
    "SELECT password_hash FROM abnoos_staff WHERE username=$1 AND active", [staff.username],
  );
  const previous = result.rows[0]?.password_hash;
  if (!previous || !(await passwordMatches(current, previous))) return "current";
  const salt = randomBytes(32).toString("hex");
  const hash = await derive(next, salt, 64) as Buffer;
  const sessionHash = digest(token);
  const client = await db.connect();
  try {
    await client.query("BEGIN");
    const changed = await client.query(`
      UPDATE abnoos_staff SET password_hash=$4 WHERE username=$1 AND active AND password_hash=$2
        AND EXISTS (SELECT 1 FROM abnoos_staff_sessions WHERE token_hash=$3 AND username=$1 AND expires_at > now())
    `, [staff.username, previous, sessionHash, salt + ":" + hash.toString("hex")]);
    if (!changed.rowCount) {
      await client.query("ROLLBACK");
      return "session";
    }
    await client.query("DELETE FROM abnoos_staff_sessions WHERE username=$1 AND token_hash<>$2", [staff.username, sessionHash]);
    await client.query("DELETE FROM abnoos_login_attempts WHERE username=$1", [staff.username]);
    await client.query("INSERT INTO abnoos_audit(actor,action,resource) VALUES ($1,'staff.password.change',$1)", [staff.username]);
    await client.query("COMMIT");
    return "success";
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally { client.release(); }
}

export async function endStaffSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token && databaseConfigured()) await database().query(`WITH ended AS (
    DELETE FROM abnoos_staff_sessions WHERE token_hash=$1 AND expires_at > now() RETURNING username
  ) INSERT INTO abnoos_audit(actor,action,resource) SELECT username,'logout',username FROM ended`, [digest(token)]);
  jar.delete(SESSION_COOKIE);
}
