import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useLocation } from "wouter";
import { Upload, Video } from "lucide-react";

export default function EnviarVideoPage() {
  const [, setLocation] = useLocation();
  const { profile } = useAuth();
  const { toast } = useToast();
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [titulo, setTitulo] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !youtubeUrl.trim()) return;

    setSubmitting(true);
    try {
      const { error } = await supabase.from("video_submissions").insert({
        user_id: profile.id,
        youtube_url: youtubeUrl.trim(),
        titulo: titulo.trim() || null,
        status: "aguardando_feedback",
      });

      if (error) throw error;

      toast({
        title: "Vídeo enviado!",
        description: "Aguarde o feedback do mentor.",
      });

      setYoutubeUrl("");
      setTitulo("");
      setLocation("/correcoes");
    } catch (error) {
      console.error("Error submitting video:", error);
      toast({
        title: "Erro ao enviar vídeo",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Enviar Vídeo para Correção</h1>
          <p className="text-muted-foreground">
            Envie um link do YouTube do seu vídeo para receber feedback do mentor
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-lg bg-primary/10">
                <Video className="h-6 w-6 text-primary" />
              </div>
              <div>
                <CardTitle>Novo Envio</CardTitle>
                <CardDescription>Preencha os dados do seu vídeo</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="titulo">Título (opcional)</Label>
                <Input
                  id="titulo"
                  placeholder="Ex: Tocando Hallelujah"
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  data-testid="input-video-title"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="youtube-url">Link do YouTube *</Label>
                <Input
                  id="youtube-url"
                  type="url"
                  placeholder="https://www.youtube.com/watch?v=..."
                  value={youtubeUrl}
                  onChange={(e) => setYoutubeUrl(e.target.value)}
                  required
                  data-testid="input-youtube-url"
                />
                <p className="text-xs text-muted-foreground">
                  Cole o link completo do seu vídeo no YouTube
                </p>
              </div>

              <Button
                type="submit"
                className="w-full"
                disabled={submitting || !youtubeUrl.trim()}
                data-testid="button-submit-video"
              >
                <Upload className="h-4 w-4 mr-2" />
                {submitting ? "Enviando..." : "Enviar para Correção"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
