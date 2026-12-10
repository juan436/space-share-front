"use client";

import { useUnreadMessages } from "../hooks/useUnreadMessages";
import { useNewMessageToast } from "../hooks/useNewMessageToast";

// Punto rojo sobre el avatar del header móvil. Montarlo solo con sesión iniciada.
export function MobileUnreadDot() {
  const { unreadCount } = useUnreadMessages();
  useNewMessageToast(unreadCount);
  if (unreadCount === 0) return null;

  return (
    <span
      role="status"
      aria-label={`${unreadCount} mensajes sin leer`}
      className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-destructive ring-2 ring-white"
    />
  );
}
