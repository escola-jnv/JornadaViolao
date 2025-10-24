import { useState, useEffect } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Search, MessageCircle, Book, HelpCircle, Users, Hash } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import type { Group } from "@shared/schema";

interface ChatSidebarProps {
  groups: Group[];
  selectedGroupId: string | null;
  onSelectGroup: (groupId: string) => void;
  unreadCounts?: Record<string, number>;
}

export function ChatSidebar({ groups, selectedGroupId, onSelectGroup, unreadCounts = {} }: ChatSidebarProps) {
  const { profile } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredGroups = groups.filter(group =>
    group.nome.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getGroupIcon = (tipo: string) => {
    switch (tipo) {
      case "geral":
        return <Hash className="h-4 w-4" />;
      case "edificacao":
        return <Book className="h-4 w-4" />;
      case "duvidas":
        return <HelpCircle className="h-4 w-4" />;
      case "caravana":
        return <Users className="h-4 w-4" />;
      default:
        return <MessageCircle className="h-4 w-4" />;
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="flex flex-col h-full bg-sidebar border-r border-sidebar-border">
      {/* User Header */}
      <div className="p-4 border-b border-sidebar-border">
        <div className="flex items-center gap-3 mb-4">
          <Avatar className="h-10 w-10">
            <AvatarImage src={profile?.foto_url || undefined} />
            <AvatarFallback className="bg-primary text-primary-foreground">
              {profile?.nome ? getInitials(profile.nome) : "U"}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-sm truncate text-sidebar-foreground">
              {profile?.nome || "Usuário"}
            </h3>
            <p className="text-xs text-muted-foreground capitalize">
              {profile?.nivel || "aluno"}
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar conversas..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-sidebar-accent border-sidebar-border"
            data-testid="input-search-chats"
          />
        </div>
      </div>

      {/* Chats List */}
      <ScrollArea className="flex-1 custom-scrollbar">
        <div className="p-2 space-y-1">
          {filteredGroups.map((group) => {
            const isSelected = selectedGroupId === group.id;
            const unreadCount = unreadCounts[group.id] || 0;

            return (
              <button
                key={group.id}
                onClick={() => onSelectGroup(group.id)}
                className={cn(
                  "w-full p-3 rounded-md flex items-center gap-3 transition-colors text-left hover-elevate active-elevate-2",
                  isSelected && "bg-sidebar-accent"
                )}
                data-testid={`chat-item-${group.id}`}
              >
                <Avatar className="h-12 w-12 flex-shrink-0">
                  <AvatarImage src={group.foto_url || undefined} />
                  <AvatarFallback className="bg-muted text-muted-foreground">
                    {getGroupIcon(group.tipo)}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h4 className="font-semibold text-sm truncate text-sidebar-foreground">
                      {group.nome}
                    </h4>
                    {unreadCount > 0 && (
                      <span className="flex-shrink-0 bg-primary text-primary-foreground text-xs font-semibold px-2 py-0.5 rounded-full min-w-[20px] text-center">
                        {unreadCount > 99 ? "99+" : unreadCount}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground capitalize truncate">
                    {group.tipo === "geral" && "Todos os alunos"}
                    {group.tipo === "edificacao" && "Conteúdo cristão"}
                    {group.tipo === "duvidas" && "Perguntas técnicas"}
                    {group.tipo === "caravana" && "Grupo da caravana"}
                    {group.tipo === "privado" && "Conversa privada"}
                  </p>
                </div>
              </button>
            );
          })}

          {filteredGroups.length === 0 && (
            <div className="text-center py-8 px-4">
              <MessageCircle className="h-12 w-12 mx-auto text-muted-foreground mb-3 opacity-50" />
              <p className="text-sm text-muted-foreground">
                {searchQuery ? "Nenhuma conversa encontrada" : "Nenhuma conversa disponível"}
              </p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
