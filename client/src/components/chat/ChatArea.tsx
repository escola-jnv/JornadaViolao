import { useEffect, useRef, useState } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { MessageBubble } from "./MessageBubble";
import { ChatHeader } from "./ChatHeader";
import { MessageInput } from "./MessageInput";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import type { Group, Message, User } from "@shared/schema";
import { Loader2 } from "lucide-react";

interface ChatAreaProps {
  group: Group | null;
}

export function ChatArea({ group }: ChatAreaProps) {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<Record<string, User>>({});
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!group) {
      setMessages([]);
      return;
    }

    loadMessages();
    subscribeToMessages();
  }, [group?.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    if (!group) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("messages")
        .select("*")
        .eq("group_id", group.id)
        .order("created_at", { ascending: true });

      if (error) throw error;

      setMessages(data || []);

      const userIds = [...new Set((data || []).map(m => m.user_id))];
      await loadUsers(userIds);
    } catch (error) {
      console.error("Error loading messages:", error);
      toast({
        title: "Erro ao carregar mensagens",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async (userIds: string[]) => {
    try {
      const { data, error } = await supabase
        .from("users")
        .select("*")
        .in("id", userIds);

      if (error) throw error;

      const usersMap: Record<string, User> = {};
      (data || []).forEach(user => {
        usersMap[user.id] = user;
      });
      setUsers(usersMap);
    } catch (error) {
      console.error("Error loading users:", error);
    }
  };

  const subscribeToMessages = () => {
    if (!group) return;

    const channel = supabase
      .channel(`messages:${group.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `group_id=eq.${group.id}`,
        },
        async (payload) => {
          const newMessage = payload.new as Message;
          setMessages(prev => [...prev, newMessage]);

          if (!users[newMessage.user_id]) {
            await loadUsers([newMessage.user_id]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const scrollToBottom = () => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  };

  const handleSendMessage = async (content: string, file?: File) => {
    if (!group || !profile) return;

    let fileUrl = null;
    let fileType = null;

    if (file) {
      try {
        const fileExt = file.name.split(".").pop();
        const fileName = `${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `chat/${group.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("attachments")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("attachments")
          .getPublicUrl(filePath);

        fileUrl = urlData.publicUrl;
        fileType = file.type;
      } catch (error) {
        console.error("Error uploading file:", error);
        toast({
          title: "Erro ao enviar arquivo",
          variant: "destructive",
        });
        throw error;
      }
    }

    try {
      const { error } = await supabase.from("messages").insert({
        group_id: group.id,
        user_id: profile.id,
        content: content || null,
        file_url: fileUrl,
        file_type: fileType,
      });

      if (error) throw error;
    } catch (error) {
      console.error("Error sending message:", error);
      toast({
        title: "Erro ao enviar mensagem",
        variant: "destructive",
      });
      throw error;
    }
  };

  if (!group) {
    return (
      <div className="flex-1 flex flex-col">
        <ChatHeader group={null} />
        <div className="flex-1 flex items-center justify-center bg-background">
          <div className="text-center">
            <p className="text-muted-foreground">Selecione uma conversa para começar</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      <ChatHeader group={group} />

      <div ref={scrollRef} className="flex-1 overflow-y-auto custom-scrollbar bg-background p-4">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-sm text-muted-foreground">Nenhuma mensagem ainda. Seja o primeiro a enviar!</p>
          </div>
        ) : (
          <div className="space-y-1">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message}
                sender={users[message.user_id] || null}
                isOwn={message.user_id === profile?.id}
              />
            ))}
          </div>
        )}
      </div>

      <MessageInput onSendMessage={handleSendMessage} disabled={!profile} />
    </div>
  );
}
