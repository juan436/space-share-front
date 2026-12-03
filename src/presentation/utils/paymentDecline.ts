/**
 * Texto para el cliente cuando el banco rechaza un pago. Wompi devuelve el motivo en
 * mayúsculas (p. ej. «TARJETA RESTRINGIDA»); se traduce a una explicación y una acción.
 * Cualquier motivo desconocido se muestra tal cual, sin inventar una causa.
 */
export function describeDecline(reason?: string): string {
  const generic = "El pago fue rechazado. Intenta de nuevo o usa otra tarjeta.";
  const text = reason?.trim();
  if (!text) return generic;

  const normalized = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const tail = "Prueba con otra tarjeta o contacta a tu banco.";

  if (normalized.includes("restring")) return `Tu banco restringió esta tarjeta para este tipo de compra. ${tail}`;
  if (normalized.includes("fondo")) return `La tarjeta no tiene fondos suficientes. ${tail}`;
  if (normalized.includes("vencid") || normalized.includes("expir")) return `La tarjeta está vencida. ${tail}`;
  if (normalized.includes("cvv") || normalized.includes("seguridad")) return `El código de seguridad no es válido. Revísalo e intenta de nuevo.`;

  const sentence = text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
  return `El banco rechazó la transacción: ${sentence}. ${tail}`;
}
