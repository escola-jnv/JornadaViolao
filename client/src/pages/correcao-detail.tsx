import { useEffect, useState, useRef } from "react";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { ArrowLeft, MessageSquare, User, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import ReactPlayer from "react-player";
import type { VideoSubmission, VideoFeedback, User as UserType } from "@shared/schema";

export default function CorrecaoDetailPage() {
  const [, params] = useRoute("/correcao/:id");
  const [, setLocation] = useLocation();
  const { profile } = useAuth();
  const [submission, setSubmission] = useState<VideoSubmission | null>(null);
  const [feedbacks, setFeedbacks] = useState<VideoFeedback[]>([]);
  const [mentors, setMentors] = useState<Record<string, UserType>>({});
  const [loading, setLoading] = useState(true);
  const playerRef = useRef<any>(null);

  useEffect(() => {
    if (params?.id) {
      loadSubmissionData();
    }
  }, [params?.id]);

  const loadSubmissionData = async () => {
    if (!params?.id) return;

    try {
      const { data: submissionData, error: submissionError } = await supabase
        .from("video_submissions")
        .select("*")
        .eq("id", params.id)
        .single();

      if (submissionError) throw submissionError;
      setSubmission(submissionData);

      const { data: feedbackData, error: feedbackError } = await supabase
        .from("video_feedback")
        .select("*")
        .eq("submission_id", params.id)
        .order("timestamp_segundos", { ascending: true });

      if (feedbackError) throw feedbackError;
      setFeedbacks(feedbackData || []);

      const mentorIds = [...new Set((feedbackData || []).map(f => f.mentor_id))];
      if (mentorIds.length > 0) {
        const { data: mentorsData, error: mentorsError } = await supabase
          .from("users")
          .select("*")
          .in("id", mentorIds);

        if (mentorsError) throw mentorsError;

        const mentorsMap: Record<string, UserType> = {};
        (mentorsData || []).forEach(mentor => {
          mentorsMap[mentor.id] = mentor;
        });
        setMentors(mentorsMap);
      }
    } catch (error) {
      console.error("Error loading submission:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatTimestamp = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const seekToTimestamp = (seconds: number) => {
    if (playerRef.current) {
      playerRef.current.seekTo(seconds, "seconds");
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Correção não encontrada</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto p-6">
        <Button
          variant="ghost"
          onClick={() => setLocation("/correcoes")}
          className="mb-6"
          data-testid="button-back-to-submissions"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <CardTitle>{submission.titulo || "Vídeo sem título"}</CardTitle>
                  <Badge className="bg-primary">Revisado</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Enviado em {format(new Date(submission.enviado_em!), "dd 'de' MMM 'às' HH:mm", { locale: ptBR })}
                </p>
              </CardHeader>
              <CardContent className="p-0">
                <div className="aspect-video">
                  <ReactPlayer
                    ref={playerRef}
                    url={submission.youtube_url}
                    width="100%"
                    height="100%"
                    controls
                    config={{
                      youtube: {
                        playerVars: { modestbranding: 1 }
                      }
                    }}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Feedback do Mentor
                </CardTitle>
              </CardHeader>
              <CardContent>
                {feedbacks.length === 0 ? (
                  <p className="text-sm text-muted-foreground text-center py-8">
                    Nenhum feedback ainda
                  </p>
                ) : (
                  <div className="space-y-4">
                    {feedbacks.map((feedback) => {
                      const mentor = mentors[feedback.mentor_id];
                      return (
                        <div
                          key={feedback.id}
                          className="p-3 rounded-lg border hover-elevate cursor-pointer"
                          onClick={() => seekToTimestamp(feedback.timestamp_segundos)}
                          data-testid={`feedback-${feedback.id}`}
                        >
                          <div className="flex items-start gap-2 mb-2">
                            <Badge variant="secondary" className="text-xs">
                              {formatTimestamp(feedback.timestamp_segundos)}
                            </Badge>
                            {mentor && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                                <User className="h-3 w-3" />
                                <span>{mentor.nome}</span>
                              </div>
                            )}
                          </div>
                          <p className="text-sm">{feedback.comentario}</p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
