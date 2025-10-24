import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MoreVertical, Hash, Book, HelpCircle, Users, MessageCircle } from "lucide-react";
import type { Group } from "@shared/schema";

interface ChatHeaderProps {
  group: Group | null;
}

export function ChatHeader({ group }: ChatHeaderProps) {
  if (!group) {
    return (
      <div className="h-16 border-b border-border bg-card flex items-center justify-center">
        <p className="text-sm text-muted-foreground">Selecione uma conversa</p>
      </div>
    );
  }

  const getGroupIcon = (tipo: string) => {
    switch (tipo) {
      case "geral":
        return <Hash className="h-5 w-5" />;
      case "edificacao":
        return <Book className="h-5 w-5" />;
      case "duvidas":
        return <HelpCircle className="h-5 w-5" />;
      case "caravana":
        return <Users className="h-5 w-5" />;
      default:
        return <MessageCircle className="h-5 w-5" />;
    }
  };

  return (
    <div className="h-16 px-4 border-b border-border bg-card flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={group.foto_url || undefined} />
          <AvatarFallback className="bg-muted text-muted-foreground">
            {getGroupIcon(group.tipo)}
          </AvatarFallback>
        </Avatar>
        <div>
          <h2 className="font-semibold text-sm">{group.nome}</h2>
          <p className="text-xs text-muted-foreground capitalize">
            {group.tipo === "geral" && "Todos os alunos"}
            {group.tipo === "edificacao" && "Conteúdo cristão"}
            {group.tipo === "duvidas" && "Perguntas técnicas"}
            {group.tipo === "caravana" && "Grupo da caravana"}
            {group.tipo === "privado" && "Conversa privada"}
          </p>
        </div>
      </div>

      <Button variant="ghost" size="icon" data-testid="button-chat-options">
        <MoreVertical className="h-5 w-5" />
      </Button>
    </div>
  );
}
