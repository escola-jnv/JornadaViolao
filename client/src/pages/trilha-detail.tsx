import { useEffect, useState } from "react";
import { useRoute, useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, CheckCircle2, Circle, Loader2, Play } from "lucide-react";
import ReactPlayer from "react-player";
import type { ContentTrack, TrackVideo, VideoProgress } from "@shared/schema";

export default function TrilhaDetailPage() {
  const [, params] = useRoute("/trilha/:id");
  const [, setLocation] = useLocation();
  const { profile } = useAuth();
  const { toast } = useToast();
  const [track, setTrack] = useState<ContentTrack | null>(null);
  const [videos, setVideos] = useState<TrackVideo[]>([]);
  const [progress, setProgress] = useState<Record<string, VideoProgress>>({});
  const [selectedVideo, setSelectedVideo] = useState<TrackVideo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params?.id) {
      loadTrackData();
    }
  }, [params?.id]);

  const loadTrackData = async () => {
    if (!params?.id || !profile) return;

    try {
      const { data: trackData, error: trackError } = await supabase
        .from("content_tracks")
        .select("*")
        .eq("id", params.id)
        .single();

      if (trackError) throw trackError;
      setTrack(trackData);

      const { data: videosData, error: videosError } = await supabase
        .from("track_videos")
        .select("*")
        .eq("track_id", params.id)
        .order("ordem", { ascending: true });

      if (videosError) throw videosError;
      setVideos(videosData || []);

      if (videosData && videosData.length > 0) {
        setSelectedVideo(videosData[0]);
      }

      const { data: progressData, error: progressError } = await supabase
        .from("video_progress")
        .select("*")
        .eq("user_id", profile.id);

      if (progressError) throw progressError;

      const progressMap: Record<string, VideoProgress> = {};
      (progressData || []).forEach(p => {
        progressMap[p.track_video_id] = p;
      });
      setProgress(progressMap);
    } catch (error) {
      console.error("Error loading track:", error);
      toast({
        title: "Erro ao carregar trilha",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const markAsCompleted = async (videoId: string) => {
    if (!profile) return;

    try {
      const { error } = await supabase.from("video_progress").upsert({
        user_id: profile.id,
        track_video_id: videoId,
        concluido: 1,
        concluido_em: new Date().toISOString(),
      });

      if (error) throw error;

      await supabase.rpc("add_user_points", {
        user_id: profile.id,
        points: 10,
      });

      toast({
        title: "Vídeo concluído!",
        description: "+10 pontos adicionados",
      });

      await loadTrackData();
    } catch (error) {
      console.error("Error marking video as completed:", error);
      toast({
        title: "Erro ao marcar como concluído",
        variant: "destructive",
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!track) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Trilha não encontrada</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-6">
        <Button
          variant="ghost"
          onClick={() => setLocation("/trilhas")}
          className="mb-6"
          data-testid="button-back-to-tracks"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Voltar
        </Button>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardContent className="p-0">
                {selectedVideo ? (
                  <div className="aspect-video">
                    <ReactPlayer
                      url={selectedVideo.youtube_url}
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
                ) : (
                  <div className="aspect-video flex items-center justify-center bg-muted">
                    <p className="text-muted-foreground">Selecione um vídeo</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {selectedVideo && (
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between gap-4 mb-4">
                    <h2 className="text-xl font-semibold">{selectedVideo.titulo}</h2>
                    {progress[selectedVideo.id]?.concluido === 1 && (
                      <Badge variant="secondary" className="flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Concluído
                      </Badge>
                    )}
                  </div>
                  {progress[selectedVideo.id]?.concluido !== 1 && (
                    <Button
                      onClick={() => markAsCompleted(selectedVideo.id)}
                      className="w-full"
                      data-testid="button-mark-completed"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Marcar como Assistido (+10 pontos)
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold mb-2">{track.nome}</h3>
                <p className="text-sm text-muted-foreground mb-4">{track.descricao}</p>

                <div className="space-y-2">
                  {videos.map((video, index) => {
                    const isCompleted = progress[video.id]?.concluido === 1;
                    const isSelected = selectedVideo?.id === video.id;

                    return (
                      <button
                        key={video.id}
                        onClick={() => setSelectedVideo(video)}
                        className={`w-full text-left p-3 rounded-md transition-colors hover-elevate active-elevate-2 ${
                          isSelected ? "bg-accent" : ""
                        }`}
                        data-testid={`video-item-${video.id}`}
                      >
                        <div className="flex items-start gap-3">
                          {isCompleted ? (
                            <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="h-5 w-5 text-muted-foreground flex-shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="text-xs font-medium text-muted-foreground">
                                {index + 1}.
                              </span>
                              <h4 className="text-sm font-medium truncate">{video.titulo}</h4>
                            </div>
                            {video.duracao && (
                              <p className="text-xs text-muted-foreground">
                                {Math.floor(video.duracao / 60)}:{(video.duracao % 60).toString().padStart(2, '0')}
                              </p>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
