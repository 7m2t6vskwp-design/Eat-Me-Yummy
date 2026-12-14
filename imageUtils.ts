import { ScannerError, type PreparedImage } from "./types";

const MAX_FILE_SIZE = 12 * 1024 * 1024;

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("decode"));
    };
    img.src = url;
  });
}

/** Validates a file and returns a downscaled JPEG (keeps API payloads and localStorage small). */
export async function prepareImage(file: File, maxSide = 1024, quality = 0.82): Promise<PreparedImage> {
  if (!file.type.startsWith("image/")) {
    throw new ScannerError("invalid_file", "Выберите файл изображения (JPG, PNG или WebP).");
  }
  if (file.size > MAX_FILE_SIZE) {
    throw new ScannerError("invalid_file", "Файл слишком большой. Максимальный размер — 12 МБ.");
  }
  let img: HTMLImageElement;
  try {
    img = await loadImage(file);
  } catch {
    throw new ScannerError("invalid_file", "Не удалось прочитать изображение. Попробуйте другой файл.");
  }
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new ScannerError("invalid_file", "Браузер не смог обработать изображение.");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL("image/jpeg", quality);
  return {
    dataUrl,
    base64: dataUrl.split(",")[1] ?? "",
    mimeType: "image/jpeg",
    fileName: file.name,
    fileSize: file.size,
  };
}
