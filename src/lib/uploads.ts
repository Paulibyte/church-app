import "server-only";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { createId } from "@/db/id";

const ALLOWED: Record<string, string> = {
  "image/png": "png", "image/jpeg": "jpg", "image/webp": "webp", "image/svg+xml": "svg",
  "application/pdf": "pdf", "audio/mpeg": "mp3", "audio/mp4": "m4a",
};

export const uploadRoot = () => path.resolve(process.env.UPLOAD_DIR || "./uploads");

/** Saves an uploaded file to local disk; returns its public URL (/files/...). */
export async function saveUpload(file: File | null, folder: string, maxMB = 5, kinds = Object.keys(ALLOWED)) {
  if (!file || file.size === 0) return null;
  if (!kinds.includes(file.type)) throw new Error("File type not allowed");
  if (file.size > maxMB * 1024 * 1024) throw new Error(`File larger than ${maxMB}MB`);
  const safeFolder = folder.replace(/[^a-z0-9-]/gi, "");
  const dir = path.join(uploadRoot(), safeFolder);
  await mkdir(dir, { recursive: true });
  const name = `${createId()}.${ALLOWED[file.type]}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return `/files/${safeFolder}/${name}`;
}
