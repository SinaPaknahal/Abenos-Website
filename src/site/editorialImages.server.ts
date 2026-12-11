import { put } from "@vercel/blob";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

export async function uploadEditorialImages(form: FormData) {
  const files = form.getAll("gallery").filter((file): file is File => file instanceof File && file.size > 0);
  if (files.length > 6 || files.some((file) => file.size > 750_000)) return null;
  const images = [];
  for (const file of files) {
    const bytes = Buffer.from(await file.arrayBuffer());
    const extension = bytes.subarray(0, 3).equals(Buffer.from([255, 216, 255])) ? "jpg"
      : bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? "png"
      : bytes.toString("ascii", 0, 4) === "RIFF" && /^WEBPVP8[ LX]$/.test(bytes.toString("ascii", 8, 16)) ? "webp" : null;
    if (!extension) return null;
    images.push({ bytes, extension, id: createHash("sha256").update(bytes).digest("hex") + "." + extension });
  }
  for (const { bytes, extension, id } of images) {
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      await put("products/" + id, bytes, { access: "private", addRandomSuffix: false, allowOverwrite: true, contentType: extension === "jpg" ? "image/jpeg" : "image/" + extension });
    } else {
      const directory = join(process.cwd(), ".product-images");
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, id), bytes, { flag: "wx" }).catch((error: NodeJS.ErrnoException) => {
        if (error.code !== "EEXIST") throw error;
      });
    }
  }
  return images.map(({ id }) => "/api/product-images/?id=" + id);
}
