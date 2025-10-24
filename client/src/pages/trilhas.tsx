import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Play, BookOpen, Loader2 } from "lucide-react";
import type { ContentTrack } from "@shared/schema";

export default function TrilhasPage() {
  const [, setLocation] = useLocation();
  const { profile } = useAuth();
  const [tracks, setTracks] = useState<ContentTrack[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTracks();
  }, []);

  const loadTracks = async () => {
    try {
      const { data, error } = await supabase
        .from("content_tracks")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setTracks(data || []);
    } catch (error) {
      console.error("Error loading tracks:", error);
    } finally {
      setLoading(false);
    }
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
      <div className="max-w-5xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Trilhas de Conteúdo</h1>
          <p className="text-muted-foreground">
            Explore as trilhas de vídeos organizadas para seu aprendizado
          </p>
        </div>

        {tracks.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4 opacity-50" />
              <p className="text-muted-foreground">Nenhuma trilha disponível no momento</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {tracks.map((track) => (
              <Card key={track.id} className="hover-elevate active-elevate-2" data-testid={`track-card-${track.id}`}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <CardTitle className="mb-2">{track.nome}</CardTitle>
                      <CardDescription>{track.descricao}</CardDescription>
                    </div>
                    <Badge variant="secondary">
                      <BookOpen className="h-3 w-3 mr-1" />
                      Trilha
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={() => setLocation(`/trilha/${track.id}`)}
                    className="w-full"
                    data-testid={`button-open-track-${track.id}`}
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Acessar Trilha
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
