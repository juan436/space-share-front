import { useEffect } from "react";
import { useToast } from "@/presentation/hooks/use-toast";

// Compartido entre headers y navegaciones: evita repetir el aviso al cambiar de página.
let lastSeenCount = 0;

export function useNewMessageToast(unreadCount: number) {
  const { toast } = useToast();

  useEffect(() => {
    if (unreadCount > lastSeenCount) {
      toast({ title: "Tienes un mensaje nuevo", description: "Ábrelo desde «Mensajes»." });
    }
    lastSeenCount = unreadCount;
  }, [unreadCount, toast]);
}
