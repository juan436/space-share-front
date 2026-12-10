import { useState, useEffect, useCallback } from "react";
import { useUseCases } from "@/presentation/providers/usecases-context";

const POLL_MS = 15000;

export function useUnreadMessages() {
  const { getUnreadCountUseCase } = useUseCases();
  const [count, setCount] = useState(0);
  const [unreadIds, setUnreadIds] = useState<string[]>([]);

  const refresh = useCallback(() => {
    getUnreadCountUseCase
      .execute()
      .then((r) => {
        setCount(r.count);
        setUnreadIds(r.conversationIds);
      })
      .catch(() => {});
  }, [getUnreadCountUseCase]);

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, POLL_MS);
    return () => clearInterval(interval);
  }, [refresh]);

  return { unreadCount: count, unreadIds, refreshUnreadCount: refresh };
}
