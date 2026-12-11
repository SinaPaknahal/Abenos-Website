import { del, get, put } from "@vercel/blob";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";
import { cookies } from "next/headers";
import { after, NextResponse } from "next/server";
import { toLatinDigits } from "@/lib/format";
import { databaseConfigured } from "@/site/catalogue.server";
import { chatDatabase, chatStaff, isChatSameOrigin } from "@/site/supportChat.server";
import { chatFileBytes, chatFileLimit, chatFileTypes } from "@/site/supportChatFiles";
import { notifyNewChat } from "@/site/supportPush.server";

const guestCookie = "abnoos_chat_guest";
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i;
const hash = (token: string) => createHash("sha256").update(token).digest("hex");
const directory = resolve(process.env.ABNOOS_CHAT_FILES_DIR || ".chat-attachments");
const maxRequest = chatFileBytes + 24 * 1024;
const reply = (data: unknown, status = 200) =>
  NextResponse.json(data, { status, headers: { "Cache-Control": "private, no-store" } });

function setGuestCookie(response: NextResponse, request: Request, token: string) {
  response.cookies.set(guestCookie, token, { httpOnly: true, sameSite: "lax", secure: new URL(request.url).protocol === "https:", path: "/", maxAge: 60 * 60 * 24 * 30 });
  return response;
}

type Attachment = { id: string; name: string; size: number };
type Message = { id: string; text: string; sender: string; time: string; attachment?: Attachment };
type ChatRow = { id: string; messages: Message[]; guest_name: string | null; guest_phone: string | null; can_send: boolean };

async function readInput(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const multipart = request.headers.get("content-type")?.startsWith("multipart/form-data");
  const limit = multipart ? maxRequest : 24 * 1024;
  if (Number(request.headers.get("content-length")) > limit) return "too_large";
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > limit) {
      await reader.cancel();
      return "too_large";
    }
    chunks.push(value);
  }
  const bytes = Buffer.concat(chunks, length);
  if (!multipart) {
    const data = JSON.parse(bytes.toString("utf8"));
    return data && typeof data === "object" ? data as Record<string, unknown> : null;
  }
  const form = await new Response(new Uint8Array(bytes), { headers: { "Content-Type": request.headers.get("content-type")! } }).formData();
  return { ...Object.fromEntries(form), staff: form.get("staff") === "1" } as Record<string, unknown>;
}

function contact(input: Record<string, unknown>) {
  const name = typeof input.name === "string" ? input.name.trim().replace(/\s+/g, " ") : "";
  const phone = typeof input.phone === "string" ? toLatinDigits(input.phone).replace(/[\s()-]/g, "") : "";
  if (name.length < 2 || name.length > 80 || !/[\p{L}]/u.test(name) || !/^\+?[0-9]{8,15}$/.test(phone)) return null;
  return { name, phone };
}

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const staffView = params.get("staff") === "1";
  if (staffView && !(await chatStaff())) return reply({}, 403);
  if (!databaseConfigured()) return reply({}, 503);
  const id = params.get("id");
  const file = params.get("file");
  if (id && !uuid.test(id) || file && (!id || !uuid.test(file))) return reply({}, 400);
  const token = (await cookies()).get(guestCookie)?.value;
  if (!staffView && !token) return file ? reply({}, 404) : setGuestCookie(
    reply({ messages: [], contactRequired: true }), request, randomBytes(32).toString("base64url"),
  );
  const db = await chatDatabase();
  if (staffView && !id) {
    const { rows } = await db.query(`SELECT id, updated_at, awaiting_reply, guest_name, guest_phone,
      left(COALESCE(NULLIF(messages->-1->>'text',''), messages->-1->'attachment'->>'name'), 140) AS preview
      FROM abnoos_chat ORDER BY awaiting_reply DESC, updated_at DESC LIMIT 100`);
    return reply({ conversations: rows });
  }
  const { rows } = await db.query<ChatRow>(staffView
    ? "SELECT id, messages, guest_name, guest_phone FROM abnoos_chat WHERE id=$1"
    : "SELECT id, messages, guest_name, guest_phone FROM abnoos_chat WHERE guest_hash=$1",
    [staffView ? id : hash(token!)]);
  const row = rows[0];
  if (file) {
    const attachment = row?.id === id && row.messages.find((message) => message.attachment?.id === file)?.attachment;
    if (!attachment) return reply({}, 404);
    const blob = process.env.BLOB_READ_WRITE_TOKEN ? await get("chat/" + file, { access: "private" }) : null;
    const bytes = process.env.BLOB_READ_WRITE_TOKEN ? null : await readFile(join(directory, file)).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "ENOENT") throw error;
      return null;
    });
    const stream = blob?.statusCode === 200 ? blob.stream : null;
    if (!bytes && !stream) return reply({}, 404);
    const filename = encodeURIComponent(attachment.name).replace(/['()*]/g, (char) => "%" + char.charCodeAt(0).toString(16));
    return new Response(bytes ? new Uint8Array(bytes) : stream, { headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": "attachment; filename*=UTF-8''" + filename,
      "Content-Length": String(attachment.size),
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    } });
  }
  if (staffView && !row) return reply({}, 404);
  return reply({
    id: row?.id, messages: row?.messages ?? [],
    contactRequired: !staffView && (!row?.guest_name || !row.guest_phone),
    ...(staffView ? { name: row?.guest_name, phone: row?.guest_phone } : {}),
  });
}

export async function POST(request: Request) {
  if (!isChatSameOrigin(request)) return reply({}, 403);
  if (!databaseConfigured()) return reply({}, 503);
  const input = await readInput(request).catch(() => null);
  if (input === "too_large") return reply({ reason: "file_size" }, 413);
  if (!input) return reply({}, 400);
  const body = typeof input.text === "string" ? input.text.trim() : "";
  const file = input.file instanceof File ? input.file : null;
  if ((!body && !file) || body.length > 2000) return reply({}, 400);
  if (file && (!file.size || file.size > chatFileBytes)) return reply({ reason: "file_size" }, 413);
  const filename = file?.name.replace(/[\u0000-\u001f\u007f/\\]/g, "_").trim() ?? "";
  if (file && (filename.length > 140 || !chatFileTypes.split(",").includes(filename.slice(filename.lastIndexOf(".")).toLowerCase()))) {
    return reply({ reason: "file_type" }, 415);
  }
  const staffView = input.staff === true;
  if (staffView && !(await chatStaff())) return reply({}, 403);
  if (staffView && (typeof input.id !== "string" || !uuid.test(input.id))) return reply({}, 400);
  const token = (await cookies()).get(guestCookie)?.value;
  const newToken = token ?? randomBytes(32).toString("base64url");
  const db = await chatDatabase();
  const client = await db.connect();
  let storedPath: string | undefined;
  let committed = false;
  try {
    await client.query("BEGIN");
    if (!staffView) await client.query("SELECT pg_advisory_xact_lock(hashtext($1), 190183023)", [hash(newToken)]);
    const { rows: [current] } = await client.query<ChatRow>(`SELECT id,messages,guest_name,guest_phone,
      updated_at < now() - interval '1 second' AS can_send FROM abnoos_chat
      WHERE ${staffView ? "id=$1" : "guest_hash=$1"} FOR UPDATE`, [staffView ? input.id : hash(newToken)]);
    if (!current && staffView) return reply({}, 404);
    if (current && (current.messages.length >= 500 || !staffView && !current.can_send)) return reply({}, 409);
    if (file && current && current.messages.filter(({ attachment }) => attachment).length >= chatFileLimit) return reply({ reason: "file_limit" }, 409);
    const guest = !staffView && (!current?.guest_name || !current?.guest_phone) ? contact(input) : null;
    if (!staffView && (!current?.guest_name || !current?.guest_phone) && !guest) return reply({ reason: "contact_required" }, 400);
    if (!current) {
      await client.query("SELECT pg_advisory_xact_lock(190183022)");
      const { rows: [recent] } = await client.query<{ total: number }>("SELECT count(*)::int AS total FROM abnoos_chat WHERE created_at > now() - interval '1 minute'");
      if (recent.total >= 12) return reply({}, 429);
    }
    const message: Message = { id: randomUUID(), text: body, sender: staffView ? "staff" : "guest", time: new Date().toISOString() };
    if (file) {
      message.attachment = { id: randomUUID(), name: filename, size: file.size };
      if (process.env.BLOB_READ_WRITE_TOKEN) {
        const path = "chat/" + message.attachment.id;
        await put(path, file, { access: "private", addRandomSuffix: false, contentType: "application/octet-stream" });
        storedPath = path;
      } else {
        await mkdir(directory, { recursive: true });
        storedPath = join(directory, message.attachment.id);
        await writeFile(storedPath, Buffer.from(await file.arrayBuffer()), { flag: "wx" });
      }
    }
    const id = current?.id ?? randomUUID();
    const messages = [...(current?.messages ?? []), message];
    if (current) {
      await client.query(`UPDATE abnoos_chat SET messages=$2, awaiting_reply=$3, updated_at=now(),
        guest_name=COALESCE(guest_name,$4), guest_phone=COALESCE(guest_phone,$5) WHERE id=$1`,
        [id, JSON.stringify(messages), !staffView, guest?.name, guest?.phone]);
    } else {
      await client.query("INSERT INTO abnoos_chat(id,guest_hash,messages,guest_name,guest_phone) VALUES($1,$2,$3,$4,$5)",
        [id, hash(newToken), JSON.stringify(messages), guest?.name, guest?.phone]);
    }
    await client.query("COMMIT");
    committed = true;
    if (!current) after(() => notifyNewChat(db, id).catch(() => {}));
    const response = reply({ id, messages, contactRequired: false }, current ? 200 : 201);
    return !staffView && !token ? setGuestCookie(response, request, newToken) : response;
  } finally {
    try {
      if (!committed) {
        await client.query("ROLLBACK");
        if (storedPath) await (process.env.BLOB_READ_WRITE_TOKEN ? del(storedPath) : unlink(storedPath)).catch(() => {});
      }
    } finally { client.release(); }
  }
}
