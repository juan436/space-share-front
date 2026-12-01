export type ReservationStatus = "pending" | "accepted" | "awaiting_payment" | "confirmed" | "expired" | "rejected" | "cancelled" | "completed";

export type EvidenceStage = "checkIn" | "checkOut";

export interface SiteEvidenceEntry {
  photos: string[];
  note: string;
  submittedBy: string;
  submittedAt: Date;
}

export interface SiteEvidence {
  checkIn?: SiteEvidenceEntry;
  checkOut?: SiteEvidenceEntry;
}

export interface Reservation {
  id: string;
  spaceId: string;
  clientId: string;
  hostId: string;
  startDate: Date;
  endDate: Date;
  basePrice: number;
  serviceFee: number;
  totalPrice: number;
  status: ReservationStatus;
  notes: string;
  quantity: number;
  eventCode?: string;
  siteEvidence?: SiteEvidence;
  space?: {
    title: string;
    images: string[];
    type: string;
    location: { city: string; state: string; country: string };
    pricePerMonth: number;
  };
  client?: { name: string; email: string; avatar?: string };
  host?: { name: string; email: string; avatar?: string };
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateReservationInput {
  spaceId: string;
  startDate: string;
  endDate: string;
  basePrice: number;
  serviceFee: number;
  totalPrice: number;
  notes?: string;
  quantity?: number;
}

export const SERVICE_FEE_PERCENTAGE = 0.05;
export const DAYS_PER_MONTH = 30;
export const MIN_RENTAL_DAYS = 15;
export const AVAILABLE_MONTHS = [1, 3, 6] as const;

/**
 * Último día OCUPADO de una reserva por meses. Mes = DAYS_PER_MONTH días (misma
 * regla que el cobro y el aviso «N días seguidos»); el conteo es inclusivo, así
 * que inicio + (30 × meses) − 1 días. Ej.: 1 dic, 1 mes → 30 dic.
 */
export function getMonthsEndDate(start: Date, months: number): Date {
  const end = new Date(start);
  end.setDate(end.getDate() + Math.round(months * DAYS_PER_MONTH) - 1);
  return end;
}

export function calculateBookingPrice(
  pricePerMonth: number,
  months: number,
  quantity: number
): { totalPrice: number; serviceFee: number; grandTotal: number } {
  const totalPrice = Math.round(pricePerMonth * months * quantity);
  const serviceFee = Math.round(totalPrice * SERVICE_FEE_PERCENTAGE);
  return { totalPrice, serviceFee, grandTotal: totalPrice + serviceFee };
}
