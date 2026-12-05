import { database } from "@/site/catalogue.server";
import { currentStaff } from "@/dashboard/auth";
import { can } from "@/dashboard/permissions";

let ready: Promise<unknown> | undefined;

export async function chatDatabase() {
  const db = database();
  ready ??= db.query(`
    DO $chat_schema$ BEGIN
    PERFORM pg_advisory_xact_lock(190183021);
    CREATE TABLE IF NOT EXISTS abnoos_chat (
      id uuid PRIMARY KEY,
      guest_hash text NOT NULL UNIQUE,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now(),
      messages jsonb NOT NULL,
      awaiting_reply boolean NOT NULL DEFAULT true
    );
    ALTER TABLE abnoos_chat ADD COLUMN IF NOT EXISTS guest_name text;
    ALTER TABLE abnoos_chat ADD COLUMN IF NOT EXISTS guest_phone text;
    CREATE INDEX IF NOT EXISTS abnoos_chat_inbox ON abnoos_chat (awaiting_reply DESC, updated_at DESC);
    CREATE INDEX IF NOT EXISTS abnoos_chat_created_at ON abnoos_chat (created_at);
    CREATE TABLE IF NOT EXISTS abnoos_chat_push (
      endpoint text PRIMARY KEY,
      username text NOT NULL,
      subscription jsonb NOT NULL
    );
    END $chat_schema$;
  `).catch((error) => { ready = undefined; throw error; });
  await ready;
  return db;
}

export async function chatStaff() {
  const staff = await currentStaff();
  return staff && can(staff.role, "products") ? staff : null;
}

export function isChatSameOrigin(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  return origin === url.origin ||
    (process.env.NODE_ENV === "development" && Boolean(host) && origin === url.protocol + "//" + host);
}
