import { useState, useEffect } from "react";
import { differenceInDays } from "date-fns";
import { DateRange } from "react-day-picker";
import { Space, checkSpaceAvailability, getNextAvailableDate, isDateRangeAvailable, getRemainingCapacity } from "@/core/domain/entities/Space";
import { calculateBookingPrice, DAYS_PER_MONTH, AVAILABLE_MONTHS, getMonthsEndDate } from "@/core/domain/entities/Reservation";
import { useUseCases } from "@/presentation/providers/usecases-context";
import { toErrorMessage } from "@/presentation/utils/error";


export function useBookingLogic(space: Space) {
  const { createReservationUseCase } = useUseCases();
  const [months, setMonths] = useState(1);
  const [mode, setMode] = useState<"months" | "dates">("dates");
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [quantity, setQuantity] = useState(1);
  const [startDate, setStartDate] = useState<Date>(new Date(new Date().setHours(0, 0, 0, 0)));
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);

  // F2: cualquier espacio de Almacenamiento o Garaje con capacity > 1 admite
  // reservas parciales compartiendo el cupo (vehículos por slot en Garaje, o
  // m² para el resto de Almacenamiento — capacity ya viene resuelto por el
  // backend en F1/F2).
  const allowsMultiUnit = (space.listingType === "storage" || space.listingType === "garage") && (space.capacity ?? 1) > 1;
  const effectiveQuantity = allowsMultiUnit ? quantity : 1;
  const displayCapacity =
    mode === "dates" && dateRange?.from
      ? getRemainingCapacity(space, dateRange.from, dateRange.to ?? dateRange.from)
      : mode === "months"
        ? getRemainingCapacity(space, startDate, getMonthsEndDate(startDate, months))
        : space.capacity || 1;

  useEffect(() => {
    setQuantity((q) => Math.min(q, Math.max(1, displayCapacity)));
  }, [displayCapacity]);

  let currentMonths = months;
  if (mode === "dates" && dateRange?.from && dateRange?.to) {
    const diffDays = differenceInDays(dateRange.to, dateRange.from) + 1;
    currentMonths = diffDays / DAYS_PER_MONTH;
  }

  const { totalPrice, serviceFee, grandTotal } = calculateBookingPrice(
    space.pricePerMonth,
    currentMonths,
    effectiveQuantity
  );

  const isMonthAvailable = (m: number) =>
    checkSpaceAvailability(space, m, startDate, effectiveQuantity);

  // Una fecha de inicio es elegible si hay cupo continuo durante toda la duración elegida.
  const isStartDateAvailable = (date: Date) => checkSpaceAvailability(space, months, date, effectiveQuantity);

  const nextDate = getNextAvailableDate(space, months, effectiveQuantity);

  const getBookingDates = (): { start: string; end: string } => {
    if (mode === "dates" && dateRange?.from && dateRange?.to) {
      return {
        start: dateRange.from.toISOString(),
        end: dateRange.to.toISOString(),
      };
    }
    return {
      start: startDate.toISOString(),
      end: getMonthsEndDate(startDate, months).toISOString(),
    };
  };

  const handleConfirmBooking = async (notes: string) => {
    setBookingError(null);
    try {
      const dates = getBookingDates();
      await createReservationUseCase.execute({
        spaceId: space.id,
        startDate: dates.start,
        endDate: dates.end,
        basePrice: totalPrice,
        serviceFee,
        totalPrice: grandTotal,
        notes,
        quantity: effectiveQuantity,
      });
    } catch (err) {
      setBookingError(toErrorMessage(err));
      throw err;
    }
  };

  const isBookingDisabled =
    mode === "months"
      ? !isMonthAvailable(months)
      : !dateRange?.from ||
        !dateRange?.to ||
        !isDateRangeAvailable(space, dateRange.from, dateRange.to, effectiveQuantity);

  const showFreeCancellation =
    mode === "months"
      ? true
      : dateRange?.from && dateRange?.to
        ? differenceInDays(dateRange.to, dateRange.from) + 1 >= DAYS_PER_MONTH
        : false;

  return {
    months, setMonths,
    mode, setMode,
    dateRange, setDateRange,
    quantity, setQuantity,
    startDate, setStartDate,
    showConfirmModal, setShowConfirmModal,
    bookingError,
    allowsMultiUnit,
    effectiveQuantity,
    displayCapacity,
    currentMonths,
    totalPrice,
    serviceFee,
    grandTotal,
    isMonthAvailable,
    isStartDateAvailable,
    nextDate,
    getBookingDates,
    handleConfirmBooking,
    isBookingDisabled,
    showFreeCancellation,
  };
}
