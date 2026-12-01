const UPLOADS_BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/api$/, "") || "http://localhost:3006";

export function resolveImageUrl(filename: string): string {
  if (filename.startsWith("http") || filename.startsWith("blob:")) return filename;
  return `${UPLOADS_BASE_URL}/uploads/${filename}`;
}

/**
 * ¿Cambió la lista de imágenes respecto a la original? Al editar un espacio solo se
 * envían `images` si cambiaron: reenviarlas sin tocar es innecesario y, si el formato
 * no coincide con el guardado, puede hacer que el API las trate como removidas.
 */
export function haveImagesChanged(original: string[] | undefined, current: string[]): boolean {
  if (!original) return true;
  return original.length !== current.length || original.some((img, i) => img !== current[i]);
}
