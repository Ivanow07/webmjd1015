import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export { cloudinary };

export interface UploadResult {
  public_id: string;
  secure_url: string;
  width: number;
  height: number;
  format: string;
  pages?: number; // For PDFs
}

export async function uploadImage(
  file: Buffer | string,
  options?: {
    folder?: string;
    transformation?: object[];
  }
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: options?.folder || "suvet",
      transformation: options?.transformation,
      resource_type: "image" as const,
    };

    if (typeof file === "string") {
      // Base64 or URL
      cloudinary.uploader.upload(file, uploadOptions, (error, result) => {
        if (error) reject(error);
        else if (result) resolve(result as UploadResult);
        else reject(new Error("Upload failed"));
      });
    } else {
      // Buffer
      cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
        if (error) reject(error);
        else if (result) resolve(result as UploadResult);
        else reject(new Error("Upload failed"));
      }).end(file);
    }
  });
}

export async function uploadPdf(
  file: Buffer | string,
  folder: string = "suvet/magazines"
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder,
      resource_type: "image" as const,
      format: "jpg",
      pages: true,
    };

    if (typeof file === "string") {
      cloudinary.uploader.upload(file, uploadOptions, (error, result) => {
        if (error) reject(error);
        else if (result) resolve(result as UploadResult);
        else reject(new Error("Upload failed"));
      });
    } else {
      cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
        if (error) reject(error);
        else if (result) resolve(result as UploadResult);
        else reject(new Error("Upload failed"));
      }).end(file);
    }
  });
}

export function getPdfPageUrl(publicId: string, pageNumber: number): string {
  return cloudinary.url(publicId, {
    resource_type: "image",
    format: "jpg",
    page: pageNumber,
    quality: "auto",
    fetch_format: "auto",
  });
}

export async function deleteAsset(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId);
}

export function getOptimizedImageUrl(
  publicId: string,
  options?: {
    width?: number;
    height?: number;
    crop?: string;
  }
): string {
  return cloudinary.url(publicId, {
    quality: "auto",
    fetch_format: "auto",
    width: options?.width,
    height: options?.height,
    crop: options?.crop || "fill",
  });
}
