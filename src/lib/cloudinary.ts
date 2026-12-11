import crypto from "node:crypto";

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  width: number;
  height: number;
  format: string;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

export async function uploadBufferToCloudinary(params: {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  folder?: string;
}): Promise<CloudinaryUploadResult> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary is not configured. Add CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET to environment variables."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000);
  const folder = params.folder || "shree-vidhi-organics/products";

  // Cloudinary signature: sorted params joined with '&' + api_secret, SHA-1 hex
  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(signaturePayload)
    .digest("hex");

  const form = new FormData();
  const uint8 = new Uint8Array(params.buffer);
  const blob = new Blob([uint8], { type: params.mimeType || "image/webp" });
  form.append("file", blob, params.filename || "product.webp");
  form.append("api_key", apiKey);
  form.append("timestamp", String(timestamp));
  form.append("folder", folder);
  form.append("signature", signature);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    {
      method: "POST",
      body: form,
    }
  );

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.secure_url) {
    throw new Error(
      data?.error?.message || `Cloudinary upload failed (HTTP ${res.status}).`
    );
  }

  return {
    secureUrl: String(data.secure_url),
    publicId: String(data.public_id || ""),
    width: Number(data.width || 0),
    height: Number(data.height || 0),
    format: String(data.format || "webp"),
  };
}
