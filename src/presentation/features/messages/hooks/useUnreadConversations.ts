import { useEffect, useState } from "react";
import { Conversation } from "@/core/domain/entities/Message";
import { useUseCases } from "@/presentation/providers/usecases-context";

// Conversaciones con mensajes sin leer. `conversations` es null mientras carga.
export function useUnreadConversations(unreadIds: string[]) {
  const { listConversationsUseCase } = useUseCases();
  const [all, setAll] = useState<Conversation[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    listConversationsUseCase.execute().then(setAll).catch(() => setFailed(true));
  }, [listConversationsUseCase]);

  return { conversations: all?.filter((c) => unreadIds.includes(c.id)) ?? null, failed };
}
