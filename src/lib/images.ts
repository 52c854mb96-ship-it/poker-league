import "server-only";
import { eq } from "drizzle-orm";
import type { Db, Tx } from "@/db";
import { image } from "@/db/schema";

/** Pictures are resized in the browser first, so real uploads are far smaller. */
export const MAX_IMAGE_BYTES = 400_000;

const PREFIX = "/api/images/";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Decides the type from the file's first bytes, never from its name. */
function sniffImageType(bytes: Buffer): string | null {
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (bytes.length > 8 && bytes.subarray(0, 8).equals(PNG_SIGNATURE)) return "image/png";
  if (
    bytes.length > 12 &&
    bytes.toString("ascii", 0, 4) === "RIFF" &&
    bytes.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

export async function storeImage(
  executor: Db | Tx,
  file: FormDataEntryValue | null,
): Promise<{ url: string } | { error: string }> {
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a picture first." };
  if (file.size > MAX_IMAGE_BYTES) return { error: "That picture is too large. Try another one." };

  const bytes = Buffer.from(await file.arrayBuffer());
  const contentType = sniffImageType(bytes);
  if (!contentType) return { error: "Use a JPEG, PNG or WebP picture." };

  const [row] = await executor
    .insert(image)
    .values({ data: bytes, contentType })
    .returning({ id: image.id });
  return { url: PREFIX + row.id };
}

export async function deleteImage(
  executor: Db | Tx,
  url: string | null | undefined,
): Promise<void> {
  if (!url?.startsWith(PREFIX)) return;
  const id = url.slice(PREFIX.length);
  if (UUID.test(id)) await executor.delete(image).where(eq(image.id, id));
}
