import { chatDatabase, chatStaff, isChatSameOrigin } from "@/site/supportChat.server";
import { allowedPushEndpoint, pushConfig, sendStaffPush } from "@/site/supportPush.server";
import type { PushSubscription } from "web-push";

export async function GET() {
  if (!(await chatStaff())) return new Response(null, { status: 403 });
  return Response.json({ publicKey: pushConfig()?.publicKey ?? null }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  if (!isChatSameOrigin(request)) return new Response(null, { status: 403 });
  const staff = await chatStaff();
  if (!staff) return new Response(null, { status: 403 });
  const input = await request.json().catch(() => null);
  if (!allowedPushEndpoint(input?.endpoint)) return new Response(null, { status: 400 });
  const db = await chatDatabase();
  if (input.test === true) {
    const { rows } = await db.query<{ subscription: PushSubscription }>(
      "SELECT subscription FROM abnoos_chat_push WHERE endpoint=$1 AND username=$2", [input.endpoint, staff.username],
    );
    if (!rows.length) return new Response(null, { status: 404 });
    const sent = await sendStaffPush(db, input.endpoint, rows[0].subscription, { test: true });
    return new Response(null, { status: sent ? 204 : 502 });
  }
  if (input.remove === true) {
    await db.query("DELETE FROM abnoos_chat_push WHERE endpoint=$1 AND username=$2", [input.endpoint, staff.username]);
  } else {
    if (!pushConfig()) return new Response(null, { status: 503 });
    const { p256dh, auth } = input.keys ?? {};
    if (!/^[\w-]{87}$/.test(p256dh ?? "") || !/^[\w-]{22}$/.test(auth ?? "")) return new Response(null, { status: 400 });
    await db.query(`INSERT INTO abnoos_chat_push(endpoint, username, subscription) VALUES($1,$2,$3)
      ON CONFLICT(endpoint) DO UPDATE SET username=EXCLUDED.username, subscription=EXCLUDED.subscription`,
      [input.endpoint, staff.username, { endpoint: input.endpoint, keys: { p256dh, auth } }]);
  }
  return new Response(null, { status: 204 });
}
