"use client";

import Link from "next/link";
import { MessageSquare } from "lucide-react";
import { useUnreadMessages } from "../hooks/useUnreadMessages";
import { useNewMessageToast } from "../hooks/useNewMessageToast";
import { HeaderMessagesList } from "./HeaderMessagesList";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/presentation/components/ui/dropdown-menu";

// Desplegable de Mensajes en las páginas públicas, con contador rojo si hay sin leer.
// Montarlo solo con sesión iniciada (consulta el API).
export function HeaderMessagesButton({ href }: { href: string }) {
  const { unreadCount, unreadIds } = useUnreadMessages();
  useNewMessageToast(unreadCount);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label={unreadCount > 0 ? `Mensajes: ${unreadCount} sin leer` : "Mensajes"}
          className="relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-[hsl(214_24%_78%)] bg-white shadow-sm transition-colors hover:bg-select-hover focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
        >
          <MessageSquare className="h-[18px] w-[18px] text-foreground" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-bold text-destructive-foreground">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="w-80 rounded-xl border border-border/50 p-1.5 shadow-lg shadow-black/5">
        <p className="px-3 py-2 text-sm font-semibold text-foreground">Mensajes</p>
        <DropdownMenuSeparator className="my-1" />
        <HeaderMessagesList messagesHref={href} unreadIds={unreadIds} />
        <DropdownMenuSeparator className="my-1" />
        <DropdownMenuItem asChild className="cursor-pointer justify-center rounded-lg px-3 py-2 text-sm font-semibold text-primary">
          <Link href={href}>Ver todos los mensajes</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
