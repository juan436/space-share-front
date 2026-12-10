"use client";

import Link from "next/link";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/presentation/providers/auth-context";
import { DropdownMenuItem } from "@/presentation/components/ui/dropdown-menu";
import { ChatAvatar } from "./ChatAvatar";
import { formatListTime } from "./ConversationList";
import { useUnreadConversations } from "../hooks/useUnreadConversations";

interface HeaderMessagesListProps {
  messagesHref: string;
  unreadIds: string[];
}

// Solo conversaciones con mensajes sin leer (una fila por persona + espacio);
// las ya vistas se consultan en «Ver todos los mensajes». Se monta al abrir el desplegable, así que cada apertura trae la lista al día.
export function HeaderMessagesList({ messagesHref, unreadIds }: HeaderMessagesListProps) {
  const { user } = useAuth();
  const { conversations: rows, failed } = useUnreadConversations(unreadIds);

  if (failed) return <p className="px-4 py-6 text-center text-sm text-muted-foreground">No se pudieron cargar los mensajes.</p>;
  if (!rows) {
    return <div className="flex justify-center py-6"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  }

  if (rows.length === 0) return <p className="px-4 py-6 text-center text-sm text-muted-foreground">No tienes mensajes nuevos.</p>;

  return (
    <div className="max-h-[360px] overflow-y-auto">
      {rows.map((c) => {
        const other = c.participants.find((p) => p.id !== user?.id);
        return (
          <DropdownMenuItem key={c.id} asChild className="cursor-pointer items-start gap-3 rounded-lg px-3 py-2.5">
            <Link href={`${messagesHref}&conversationId=${c.id}`}>
              <ChatAvatar name={other?.name} src={other?.avatar} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="truncate text-sm font-semibold">{other?.name ?? "Usuario"}</p>
                  <span className="shrink-0 text-xs text-muted-foreground">{formatListTime(c.lastMessageAt)}</span>
                </div>
                <p className="truncate text-xs text-muted-foreground">{c.space?.title}</p>
                <p className="truncate text-xs font-medium text-foreground">{c.lastMessageText}</p>
              </div>
              <span aria-label="Sin leer" className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-destructive" />
            </Link>
          </DropdownMenuItem>
        );
      })}
    </div>
  );
}
