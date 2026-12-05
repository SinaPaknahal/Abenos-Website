import { signInStaff } from "@/dashboard/auth";

export async function POST(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  // Next can normalize the dev server URL to its bind address (0.0.0.0).
  const developmentOrigin = process.env.NODE_ENV === "development" && host
    ? url.protocol + "//" + host
    : null;
  if (!origin || (origin !== url.origin && origin !== developmentOrigin)) return new Response(null, { status: 403 });
  const input = await request.json().catch(() => null);
  if (typeof input?.username !== "string" || typeof input?.password !== "string") return new Response(null, { status: 400 });
  const ok = await signInStaff(input.username.trim().toLowerCase(), input.password);
  return new Response(null, { status: ok ? 204 : 401 });
}
