import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { FileText, Image as ImageIcon, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Message, User } from "@shared/schema";

interface MessageBubbleProps {
  message: Message;
  sender: User | null;
  isOwn: boolean;
}

export function MessageBubble({ message, sender, isOwn }: MessageBubbleProps) {
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map(n => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatTime = (date: Date | string) => {
    return format(new Date(date), "HH:mm", { locale: ptBR });
  };

  const renderFilePreview = () => {
    if (!message.file_url) return null;

    const isImage = message.file_type?.startsWith("image/");
    const isPDF = message.file_type === "application/pdf";

    if (isImage) {
      return (
        <div className="mb-2 rounded-md overflow-hidden max-w-xs">
          <img
            src={message.file_url}
            alt="Anexo"
            className="w-full h-auto"
          />
        </div>
      );
    }

    if (isPDF) {
      return (
        <a
          href={message.file_url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 p-3 rounded-md bg-background/50 hover:bg-background/80 transition-colors mb-2"
          data-testid={`file-attachment-${message.id}`}
        >
          <FileText className="h-5 w-5" />
          <span className="text-sm font-medium">Documento PDF</span>
          <Download className="h-4 w-4 ml-auto" />
        </a>
      );
    }

    return (
      <a
        href={message.file_url}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 p-3 rounded-md bg-background/50 hover:bg-background/80 transition-colors mb-2"
        data-testid={`file-attachment-${message.id}`}
      >
        <Download className="h-5 w-5" />
        <span className="text-sm font-medium">Arquivo anexo</span>
      </a>
    );
  };

  return (
    <div
      className={cn(
        "flex gap-2 mb-3 max-w-[85%]",
        isOwn ? "ml-auto flex-row-reverse" : "mr-auto"
      )}
      data-testid={`message-${message.id}`}
    >
      {!isOwn && (
        <Avatar className="h-8 w-8 flex-shrink-0">
          <AvatarImage src={sender?.foto_url || undefined} />
          <AvatarFallback className="bg-muted text-muted-foreground text-xs">
            {sender?.nome ? getInitials(sender.nome) : "U"}
          </AvatarFallback>
        </Avatar>
      )}

      <div className={cn("flex flex-col", isOwn ? "items-end" : "items-start")}>
        {!isOwn && sender && (
          <span className="text-xs font-medium text-muted-foreground mb-1 px-3">
            {sender.nome}
          </span>
        )}

        <div
          className={cn(
            "px-3 py-2 max-w-full",
            isOwn ? "message-bubble-sent" : "message-bubble-received"
          )}
        >
          {renderFilePreview()}
          {message.content && (
            <p className="text-sm whitespace-pre-wrap break-words">
              {message.content}
            </p>
          )}
          <span
            className={cn(
              "text-[10px] mt-1 block opacity-70",
              isOwn ? "text-white" : "text-muted-foreground"
            )}
          >
            {formatTime(message.created_at!)}
          </span>
        </div>
      </div>
    </div>
  );
}
