import { v2 as cloudinary } from "cloudinary";

let configured = false;

export const isCloudinaryConfigured = () => {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
};

export const ensureCloudinaryConfigured = () => {
  if (!isCloudinaryConfigured()) {
    const err = new Error(
      "Cloudinary is not fully configured. Please set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in server/.env."
    );
    err.statusCode = 500;
    throw err;
  }

  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
};

/**
 * Stream an in-memory file Buffer directly to Cloudinary using authenticated (private) access.
 * No temporary file is written to the local filesystem.
 */
export const uploadBufferToCloudinary = (
  fileBuffer,
  { folder, publicId, mimeType }
) => {
  ensureCloudinaryConfigured();

  const resourceType = mimeType === "application/pdf" ? "raw" : "image";
  const resolvedPublicId =
    mimeType === "application/pdf" && !publicId.endsWith(".pdf")
      ? `${publicId}.pdf`
      : publicId;

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: resolvedPublicId,
        resource_type: resourceType,
        type: "authenticated",
        use_filename: false,
        unique_filename: true,
        overwrite: false,
      },
      (error, result) => {
        if (error) {
          if (error.http_code === 403 || /status code - 403/i.test(error.message || "")) {
            const permErr = new Error(
              "Cloudinary rejected upload (403 Forbidden). Your CLOUDINARY_API_KEY lacks 'create' permission or your Cloudinary account is unverified. Check Cloudinary Console → Settings → API Keys."
            );
            permErr.statusCode = 502;
            return reject(permErr);
          }
          return reject(error);
        }
        return resolve({
          fileUrl: result.secure_url,
          storageKey: result.public_id,
          cloudinaryResourceType: resourceType,
          bytes: result.bytes,
          pages: result.pages || null,
        });
      }
    );

    uploadStream.end(fileBuffer);
  });
};

/**
 * Generate a short-lived signed URL (default 5 minutes) for controlled document access.
 */
export const generateSignedDownloadUrl = (
  storageKey,
  { resourceType = "image", expiresInSeconds = 300, mimeType = "application/pdf" } = {}
) => {
  ensureCloudinaryConfigured();

  const expiresAt = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const format =
    mimeType === "application/pdf"
      ? "pdf"
      : mimeType === "image/png"
      ? "png"
      : "jpg";

  if (resourceType === "raw") {
    return cloudinary.utils.private_download_url(storageKey, "", {
      resource_type: "raw",
      type: "authenticated",
      expires_at: expiresAt,
      attachment: true,
    });
  }

  return cloudinary.url(storageKey, {
    resource_type: resourceType,
    type: "authenticated",
    sign_url: true,
    expires_at: expiresAt,
    format,
    secure: true,
  });
};

/**
 * Fetch a private Cloudinary file as a Buffer (for server-side OCR).
 */
export const fetchCloudinaryFileBuffer = async (
  storageKey,
  { resourceType = "image", mimeType = "application/pdf" } = {}
) => {
  const signedUrl = generateSignedDownloadUrl(storageKey, {
    resourceType,
    expiresInSeconds: 180,
    mimeType,
  });

  const response = await fetch(signedUrl);
  if (!response.ok) {
    throw new Error(
      `Failed to fetch private document from Cloudinary (HTTP ${response.status})`
    );
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
};

/**
 * Delete a private asset from Cloudinary.
 */
export const deleteFromCloudinary = async (
  storageKey,
  resourceType = "image"
) => {
  if (!isCloudinaryConfigured() || !storageKey) return null;
  ensureCloudinaryConfigured();

  return cloudinary.uploader.destroy(storageKey, {
    resource_type: resourceType,
    type: "authenticated",
  });
};
