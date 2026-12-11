import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { firebaseConfigured, storage } from "../firebase";

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_RAW_BYTES = 8 * 1024 * 1024; // 8 MB input ceiling

/**
 * Validates and compresses an image file into a browser-safe DataURL and Blob.
 * Keeps local demo storage lightweight while preserving crisp avatar/post visuals.
 */
export function processImageFile(file, { maxWidth = 800, maxHeight = 800, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("No file selected."));
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return reject(new Error("Please select a JPG, PNG, WebP, or GIF image."));
    }
    if (file.size > MAX_RAW_BYTES) {
      return reject(new Error("Image is too large. Please pick an image under 8 MB."));
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read the selected image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Selected file is not a valid image."));
      img.onload = () => {
        let { width, height } = img;
        const ratio = Math.min(maxWidth / width, maxHeight / height, 1);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, width, height);

        const outputType = file.type === "image/png" ? "image/png" : "image/jpeg";
        const dataUrl = canvas.toDataURL(outputType, quality);
        canvas.toBlob(
          (blob) => resolve({ dataUrl, blob, width, height }),
          outputType,
          quality
        );
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads an image to Firebase Storage when configured, or returns the compressed
 * DataURL in local demo mode.
 */
export async function uploadProfileOrPostImage(file, storagePath, options) {
  const processed = await processImageFile(file, options);
  if (firebaseConfigured && storage && processed.blob) {
    const fileRef = ref(storage, storagePath);
    await uploadBytes(fileRef, processed.blob, { contentType: processed.blob.type });
    return await getDownloadURL(fileRef);
  }
  return processed.dataUrl;
}
