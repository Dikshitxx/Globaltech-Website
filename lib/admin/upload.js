import { randomUUID } from "node:crypto";
import { mkdir, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { HttpError } from "@/lib/api";

/** Read a bounded binary request before invoking third-party parsers. @param {Request} request @param {number} limit */
export async function binary(request, limit) {
  if (Number(request.headers.get("content-length")) > limit)
    throw new HttpError(413, "File too large");
  const reader = request.body?.getReader();
  if (!reader) throw new HttpError(400, "Missing file");
  let length = 0;
  const chunks = [];
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.byteLength;
    if (length > limit) {
      await reader.cancel();
      throw new HttpError(413, "File too large");
    }
    chunks.push(value);
  }
  if (!length) throw new HttpError(400, "Empty file");
  return Buffer.concat(chunks);
}
/** Video and audio formats accepted for media uploads, identified by their leading bytes. */
const MEDIA = {
  video: {
    limit: 50 * 1024 * 1024,
    label: "Use an MP4 or WebM video under 50 MB",
    detect: (b) => (isMp4(b) && !isAudioMp4(b) ? "mp4" : isWebm(b) ? "webm" : null),
  },
  audio: {
    limit: 15 * 1024 * 1024,
    label: "Use an MP3, M4A, OGG or WAV file under 15 MB",
    detect: (b) =>
      isMp3(b) ? "mp3" : isMp4(b) ? "m4a" : ascii(b, 0, 4) === "OggS" ? "ogg" : isWav(b) ? "wav" : null,
  },
};
const ascii = (b, start, end) => b.subarray(start, end).toString("latin1");
const isMp4 = (b) => b.length > 12 && ascii(b, 4, 8) === "ftyp";
const isAudioMp4 = (b) => ["M4A ", "M4B "].includes(ascii(b, 8, 12));
const isWebm = (b) => b.length > 4 && b.readUInt32BE(0) === 0x1a45dfa3;
const isWav = (b) => ascii(b, 0, 4) === "RIFF" && ascii(b, 8, 12) === "WAVE";
const isMp3 = (b) => ascii(b, 0, 3) === "ID3" || (b[0] === 0xff && (b[1] & 0xe0) === 0xe0);

/** Store a video or audio file as-is under a random name after checking its real format.
 * @param {Request} request @param {"video"|"audio"} kind */
export async function ingestMedia(request, kind) {
  const spec = MEDIA[kind];
  if (!spec) throw new HttpError(400, "Choose video or audio");
  const bytes = await binary(request, spec.limit);
  const ext = spec.detect(bytes);
  if (!ext) throw new HttpError(415, spec.label, { [kind]: [spec.label] });
  const filename = `${randomUUID()}.${ext}`,
    dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), bytes, { flag: "wx" });
  return { url: `/media/${filename}` };
}

/** Decode raster pixels, strip metadata and persist immutable WebP assets. @param {Request} request */
export async function ingestImage(request) {
  const bytes = await binary(request, 8 * 1024 * 1024);
  const mime = request.headers.get("content-type")?.split(";")[0];
  if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(mime))
    throw new HttpError(415, "Use JPG, PNG, AVIF or WebP");
  let data;
  try {
    const src = sharp(bytes, { limitInputPixels: 24_000_000, failOn: "error" }),
      meta = await src.metadata();
    if (!["jpeg", "png", "webp", "heif"].includes(meta.format) || meta.pages > 1) throw new Error();
    data = await src
      .rotate()
      .resize({ width: 1920, height: 2400, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
  } catch {
    throw new HttpError(422, "File could not be decoded as a supported still image", {
      image: ["Choose a raster image under 24 megapixels and 8 MB"],
    });
  }
  const filename = `${randomUUID()}.webp`,
    dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), data, { flag: "wx" });
  return { url: `/media/${filename}` };
}

/** Store a testimonial avatar or company logo in the shared immutable upload location.
 * Both fields accept only JPEG, PNG or WebP files up to 2 MB and are decoded before saving. */
export async function ingestTestimonialImage(request, field) {
  if (field !== "avatar" && field !== "companyLogo") throw new HttpError(422, "Choose a personal photo or company logo.");
  const bytes = await binary(request, 2 * 1024 * 1024);
  const mime = request.headers.get("content-type")?.split(";")[0];
  const formatByMime = { "image/jpeg": "jpeg", "image/png": "png", "image/webp": "webp" };
  if (!formatByMime[mime]) throw new HttpError(415, "Choose a JPEG, PNG or WebP image.");
  let data;
  try {
    const source = sharp(bytes, { limitInputPixels: 24_000_000, failOn: "error" });
    const metadata = await source.metadata();
    if (metadata.format !== formatByMime[mime] || metadata.pages > 1) throw new Error();
    const resize = field === "avatar" ? { width: 512, height: 512 } : { width: 1200, height: 800 };
    data = await source
      .rotate()
      .resize({ ...resize, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toBuffer();
  } catch {
    throw new HttpError(422, "File could not be decoded as the selected JPEG, PNG or WebP image.");
  }
  const filename = `${randomUUID()}.webp`;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, filename), data, { flag: "wx" });
  return { url: `/media/${filename}` };
}

export async function isStoredTestimonialImage(url) {
  const filename = typeof url === "string" && url.match(/^\/media\/([0-9a-f-]{36}\.webp)$/i)?.[1];
  if (!filename) return false;
  try {
    return (await stat(path.join(process.cwd(), "public", "uploads", filename))).isFile();
  } catch {
    return false;
  }
}
