import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Video, Eye, Clock, CheckCircle2, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { VideoSubmission } from "@shared/schema";

export default function CorrecoesPage() {
  const [, setLocation] = useLocation();
  const { profile } = useAuth();
  const [submissions, setSubmissions] = useState<VideoSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (profile) {
      loadSubmissions();
    }
  }, [profile]);

  const loadSubmissions = async () => {
    if (!profile) return;

    try {
      const { data, error } = await supabase
        .from("video_submissions")
        .select("*")
        .eq("user_id", profile.id)
        .order("enviado_em", { ascending: false });

      if (error) throw error;
      setSubmissions(data || []);
    } catch (error) {
      console.error("Error loading submissions:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    if (status === "aguardando_feedback") {
      return (
        <Badge variant="secondary" className="flex items-center gap-1">
          <Clock className="h-3 w-3" />
          Aguardando
        </Badge>
      );
    }
    return (
      <Badge className="flex items-center gap-1 bg-primary">
        <CheckCircle2 className="h-3 w-3" />
        Revisado
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Minhas Correções</h1>
            <p className="text-muted-foreground">
              Acompanhe o status dos vídeos enviados
            </p>
          </div>
          <Button onClick={() => setLocation("/enviar-video")} data-testid="button-new-submission">
            <Video className="h-4 w-4 mr-2" />
            Enviar Novo Vídeo
          </Button>
        </div>

        {submissions.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Video className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
              <p className="text-muted-foreground mb-4">Você ainda não enviou nenhum vídeo</p>
              <Button onClick={() => setLocation("/enviar-video")} data-testid="button-first-submission">
                Enviar Primeiro Vídeo
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {submissions.map((submission) => (
              <Card key={submission.id} className="hover-elevate active-elevate-2" data-testid={`submission-${submission.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="p-2 rounded-lg bg-primary/10">
                        <Video className="h-5 w-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base mb-1">
                          {submission.titulo || "Vídeo sem título"}
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          Enviado em {format(new Date(submission.enviado_em!), "dd 'de' MMM 'às' HH:mm", { locale: ptBR })}
                        </p>
                      </div>
                    </div>
                    {getStatusBadge(submission.status)}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => window.open(submission.youtube_url, "_blank")}
                      className="flex-1"
                      data-testid={`button-watch-${submission.id}`}
                    >
                      <Eye className="h-4 w-4 mr-2" />
                      Assistir no YouTube
                    </Button>
                    {submission.status === "revisado" && (
                      <Button
                        onClick={() => setLocation(`/correcao/${submission.id}`)}
                        className="flex-1"
                        data-testid={`button-view-feedback-${submission.id}`}
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Ver Feedback
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
