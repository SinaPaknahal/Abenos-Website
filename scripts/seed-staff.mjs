import { randomBytes, scryptSync } from "node:crypto";
import { readFile, mkdir, writeFile } from "node:fs/promises";
import pg from "pg";

const url = new URL(process.env.DATABASE_URL ?? "");
if (!["127.0.0.1", "localhost"].includes(url.hostname) || process.env.NODE_ENV === "production") {
  throw new Error("Development seed requires a local database");
}
const accounts = [
  ["admin", "SUPER_ADMIN"],
  ["product.support", "PRODUCT_SUPPORT"],
  ["seo.specialist", "SEO_SPECIALIST"],
];
const directory = new URL("../.local-postgres/", import.meta.url);
const file = new URL("staff-credentials.json", directory);
await mkdir(directory, { recursive: true });
try {
  await writeFile(file, JSON.stringify(accounts.map(([username, role]) => ({
    username, role, password: randomBytes(24).toString("base64url"),
  })), null, 2), { flag: "wx" });
} catch (error) {
  if (error.code !== "EEXIST") throw error;
}
const credentials = JSON.parse(await readFile(file, "utf8"));
const client = new pg.Client({ connectionString: url.toString(), connectionTimeoutMillis: 5000 });
await client.connect();
try {
  await client.query(await readFile(new URL("../src/dashboard/schema.sql", import.meta.url), "utf8"));
  for (const [username, role] of accounts) {
    const password = credentials.find((entry) => entry.username === username)?.password;
    if (typeof password !== "string" || password.length < 24) throw new Error("Invalid local credentials file");
    const salt = randomBytes(16).toString("hex");
    const hash = salt + ":" + scryptSync(password, salt, 64).toString("hex");
    await client.query("INSERT INTO abnoos_staff (username,password_hash,role) VALUES ($1,$2,$3) ON CONFLICT (username) DO NOTHING", [username, hash, role]);
  }
  console.log("Development accounts are available in .local-postgres/staff-credentials.json");
} finally {
  await client.end();
}
