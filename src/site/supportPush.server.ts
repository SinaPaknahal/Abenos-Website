import type { PushSubscription } from "web-push";
import type { Pool } from "pg";

export function pushConfig() {
  const publicKey = process.env.ABNOOS_PUSH_PUBLIC_KEY;
  const privateKey = process.env.ABNOOS_PUSH_PRIVATE_KEY;
  const subject = process.env.ABNOOS_PUSH_SUBJECT;
  return publicKey && privateKey && subject ? { publicKey, privateKey, subject } : null;
}

export function allowedPushEndpoint(endpoint: unknown): endpoint is string {
  if (typeof endpoint !== "string" || endpoint.length > 2000) return false;
  try {
    const url = new URL(endpoint);
    return url.protocol === "https:" && !url.port && !url.username && !url.password &&
      (["fcm.googleapis.com", "updates.push.services.mozilla.com", "web.push.apple.com"].includes(url.hostname) ||
        url.hostname.endsWith(".push.apple.com"));
  } catch {
    return false;
  }
}

export async function notifyNewChat(db: Pool, id: string) {
  const vapidDetails = pushConfig();
  if (!vapidDetails) return;
  const { rows } = await db.query<{ endpoint: string; subscription: PushSubscription }>(
    `SELECT p.endpoint, p.subscription FROM abnoos_chat_push p JOIN abnoos_staff s USING (username)
     WHERE s.active AND s.role IN ('SUPER_ADMIN', 'PRODUCT_SUPPORT')`
  );
  await Promise.allSettled(rows.map(({ endpoint, subscription }) => sendStaffPush(db, endpoint, subscription, { id })));
}

export async function sendStaffPush(db: Pool, endpoint: string, subscription: PushSubscription, payload: { id: string } | { test: true }) {
  const vapidDetails = pushConfig();
  if (!vapidDetails || !allowedPushEndpoint(endpoint)) return false;
  const { default: webPush } = await import("web-push");
  try {
    await webPush.sendNotification({ ...subscription, endpoint }, JSON.stringify(payload), {
      vapidDetails, TTL: 300, timeout: 3500,
    });
    return true;
  } catch (error) {
    const { statusCode } = error as { statusCode?: number };
    if (statusCode === 404 || statusCode === 410) {
      await db.query("DELETE FROM abnoos_chat_push WHERE endpoint=$1", [endpoint]);
    }
    return false;
  }
}
