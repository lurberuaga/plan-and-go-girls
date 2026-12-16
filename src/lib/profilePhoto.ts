export const PHOTO_MAX_BYTES = 10 * 1024 * 1024;
const SIZE = 256;

/** Comprueba el archivo elegido; devuelve el aviso a enseñar o `null` si vale. */
export function photoError(file: { type: string; size: number }): string | null {
  if (!file.type.startsWith("image/")) return "Elige una imagen (JPG, PNG o WebP).";
  if (file.size > PHOTO_MAX_BYTES) return "La imagen pesa demasiado: elige una de menos de 10 MB.";
  return null;
}

/** Recorte cuadrado centrado de una imagen de `width` × `height`. */
export function squareCrop(width: number, height: number): { x: number; y: number; side: number } {
  const side = Math.min(width, height);
  return { x: Math.round((width - side) / 2), y: Math.round((height - side) / 2), side };
}

/** Convierte la foto en un cuadrado pequeño (256 px) para guardarla en el dispositivo sin llenarlo. */
export async function toProfilePhoto(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  try {
    const { x, y, side } = squareCrop(bitmap.width, bitmap.height);
    const canvas = document.createElement("canvas");
    canvas.width = SIZE;
    canvas.height = SIZE;
    const context = canvas.getContext("2d");
    if (!context || side === 0) throw new Error("No se pudo leer la imagen");
    context.drawImage(bitmap, x, y, side, side, 0, 0, SIZE, SIZE);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    bitmap.close();
  }
}
