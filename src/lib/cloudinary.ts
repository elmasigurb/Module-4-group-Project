/**
 * Cloudinary API: stores and serves the receipt images.
 *
 * Uploads use an *unsigned upload preset*, so no API secret is needed in the app.
 * The preset (set up in the Cloudinary console) decides the folder, allowed formats
 * and max file size. See docs/DEVELOPMENT.md → "Cloudinary setup".
 */

const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB (Cloudinary free plan limit for images)
export const ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'application/pdf',
];

export interface UploadedImage {
  /** HTTPS URL of the original file */
  url: string;
  /** Cloudinary ID, e.g. "kvitt/abc123" */
  publicId: string;
}

/** Error with a message that can be shown to the user (Icelandic) */
export class UploadError extends Error {}

export async function uploadReceiptImage(file: File): Promise<UploadedImage> {
  if (!cloudName || !uploadPreset) {
    throw new UploadError('Myndageymsla er ekki uppsett. Hafðu samband við stjórnanda.');
  }
  if (!ACCEPTED_TYPES.includes(file.type)) {
    throw new UploadError('Aðeins er hægt að hlaða upp myndum (JPG, PNG, WEBP, HEIC) eða PDF.');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new UploadError('Skráin er of stór. Hámarksstærð er 10 MB.');
  }

  const body = new FormData();
  body.append('file', file);
  body.append('upload_preset', uploadPreset);

  let response: Response;
  try {
    response = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
      method: 'POST',
      body,
    });
  } catch {
    throw new UploadError('Ekki náðist samband. Athugaðu nettenginguna og reyndu aftur.');
  }

  if (!response.ok) {
    throw new UploadError('Ekki tókst að hlaða upp myndinni. Reyndu aftur.');
  }

  const data = (await response.json()) as { secure_url: string; public_id: string };
  return { url: data.secure_url, publicId: data.public_id };
}

type ImageSize = 'thumb' | 'medium' | 'full';

/**
 * Cloudinary transformations, added to the URL. Cloudinary resizes and compresses the image
 * on the fly (f_auto = best format, q_auto = good quality at small file size).
 * pg_1 shows the first page of a PDF as an image.
 */
const transformations: Record<ImageSize, string> = {
  thumb: 'c_fill,g_north,w_88,h_124,pg_1,f_auto,q_auto', // 2× the 44×62 paper thumbnail
  medium: 'c_limit,w_600,pg_1,f_auto,q_auto',
  full: 'c_limit,w_1200,pg_1,f_auto,q_auto',
};

/** Returns a resized version of a Cloudinary image URL. Other URLs are returned unchanged. */
export function receiptImageUrl(url: string, size: ImageSize): string {
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) return url;
  return url.replace('/upload/', `/upload/${transformations[size]}/`);
}
