import { get, put } from "@vercel/blob";
import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { currentStaff } from "@/dashboard/auth";
import { can } from "@/dashboard/permissions";

const directory = join(process.cwd(), ".product-images");
const maxBytes = 4 * 1024 * 1024;
const formats = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

function format(bytes: Buffer) {
  if (bytes.length < 16) return null;
  if (bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255]))) return "jpg";
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return "png";
  if (bytes.toString("ascii", 0, 4) === "RIFF" && /^WEBPVP8[ LX]$/.test(bytes.toString("ascii", 8, 16))) return "webp";
  return null;
}

export async function POST(request: Request) {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  const devOrigin = process.env.NODE_ENV === "development" && request.headers.get("host")
    ? url.protocol + "//" + request.headers.get("host") : null;
  if (!origin || (origin !== url.origin && origin !== devOrigin)) return new Response(null, { status: 403 });
  const staff = await currentStaff();
  if (!staff || !can(staff.role, "products")) return new Response(null, { status: 403 });
  if (!request.body) return new Response(null, { status: 400 });
  if (Number(request.headers.get("content-length")) > maxBytes) return new Response(null, { status: 413 });
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > maxBytes) {
      await reader.cancel();
      return new Response(null, { status: 413 });
    }
    chunks.push(value);
  }
  const bytes = Buffer.concat(chunks, length);
  const extension = format(bytes);
  if (!extension) return new Response(null, { status: 415 });
  const id = createHash("sha256").update(bytes).digest("hex") + "." + extension;
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    await put("products/" + id, bytes, {
      access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: formats[extension],
    });
  } else {
    await mkdir(directory, { recursive: true });
    await writeFile(join(directory, id), bytes, { flag: "wx" }).catch((error: NodeJS.ErrnoException) => {
      if (error.code !== "EEXIST") throw error;
    });
  }
  return Response.json({ url: "/api/product-images/?id=" + id }, { status: 201 });
}

export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id") ?? "";
  const extension = /^[a-f0-9]{64}\.(jpg|png|webp)$/.exec(id)?.[1] as keyof typeof formats | undefined;
  if (!extension) return new Response(null, { status: 404 });
  try {
    const blob = process.env.BLOB_READ_WRITE_TOKEN ? await get("products/" + id, { access: "private" }) : null;
    const body = process.env.BLOB_READ_WRITE_TOKEN
      ? blob?.statusCode === 200 ? blob.stream : null
      : new Uint8Array(await readFile(join(directory, id)));
    if (!body) return new Response(null, { status: 404 });
    return new Response(body, { headers: {
      "Content-Type": formats[extension],
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Cache-Control": "public, max-age=31536000, immutable",
    } });
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return new Response(null, { status: 404 });
    throw error;
  }
}
