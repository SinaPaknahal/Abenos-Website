import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";

const key = "abnoos_proforma_session";
const fingerprint = (token: string) => createHash("sha256").update(token).digest("hex");

export async function proformaOwner(create = false) {
  const jar = await cookies();
  const existing = jar.get(key)?.value;
  if (existing && /^[a-f0-9]{64}$/.test(existing)) return fingerprint(existing);
  if (!create) return null;
  const token = randomBytes(32).toString("hex");
  jar.set(key, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 24 * 90 });
  return fingerprint(token);
}
