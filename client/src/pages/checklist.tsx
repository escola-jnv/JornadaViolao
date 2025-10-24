import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { Music, Guitar, ListMusic, Video, Church, Trophy, Loader2 } from "lucide-react";
import { format, startOfDay } from "date-fns";
import { ptBR } from "date-fns/locale";

interface ChecklistItem {
  key: string;
  label: string;
  icon: any;
  points: number;
}

const CHECKLIST_ITEMS: ChecklistItem[] = [
  { key: "treino_acordes", label: "Treino de Acordes", icon: Music, points: 10 },
  { key: "treino_ritmo", label: "Treino de Ritmo", icon: Guitar, points: 10 },
  { key: "repertorio", label: "Repertório", icon: ListMusic, points: 10 },
  { key: "aula_gravada", label: "Aula Gravada", icon: Video, points: 10 },
  { key: "tocar_igreja", label: "Tocar na Igreja", icon: Church, points: 20 },
];

export default function ChecklistPage() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [totalPoints, setTotalPoints] = useState(0);

  useEffect(() => {
    if (profile) {
      loadTodayChecklist();
    }
  }, [profile]);

  const loadTodayChecklist = async () => {
    if (!profile) return;

    try {
      const today = startOfDay(new Date()).toISOString();

      const { data, error } = await supabase
        .from("daily_checklist")
        .select("*")
        .eq("user_id", profile.id)
        .gte("data", today)
        .single();

      if (error && error.code !== "PGRST116") throw error;

      if (data) {
        const checklistData: Record<string, boolean> = {};
        let points = 0;
        CHECKLIST_ITEMS.forEach(item => {
          const value = data[item.key] === 1;
          checklistData[item.key] = value;
          if (value) points += item.points;
        });
        setChecklist(checklistData);
        setTotalPoints(points);
      } else {
        const checklistData: Record<string, boolean> = {};
        CHECKLIST_ITEMS.forEach(item => {
          checklistData[item.key] = false;
        });
        setChecklist(checklistData);
        setTotalPoints(0);
      }
    } catch (error) {
      console.error("Error loading checklist:", error);
      toast({
        title: "Erro ao carregar checklist",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleChecklistItem = async (key: string, points: number) => {
    if (!profile || saving) return;

    const newValue = !checklist[key];
    const newChecklist = { ...checklist, [key]: newValue };
    setChecklist(newChecklist);

    const newTotalPoints = CHECKLIST_ITEMS.reduce((sum, item) => {
      return sum + (newChecklist[item.key] ? item.points : 0);
    }, 0);
    setTotalPoints(newTotalPoints);

    setSaving(true);
    try {
      const today = startOfDay(new Date()).toISOString();

      const checklistData: any = {
        user_id: profile.id,
        data: today,
        pontos_ganhos: newTotalPoints,
      };

      CHECKLIST_ITEMS.forEach(item => {
        checklistData[item.key] = newChecklist[item.key] ? 1 : 0;
      });

      const { error } = await supabase
        .from("daily_checklist")
        .upsert(checklistData, {
          onConflict: "user_id,data",
        });

      if (error) throw error;

      if (newValue) {
        await supabase.rpc("add_user_points", {
          user_id: profile.id,
          points: points,
        });

        toast({
          title: "Atividade concluída!",
          description: `+${points} pontos adicionados`,
        });
      } else {
        await supabase.rpc("subtract_user_points", {
          user_id: profile.id,
          points: points,
        });
      }
    } catch (error) {
      console.error("Error updating checklist:", error);
      setChecklist({ ...checklist, [key]: !newValue });
      setTotalPoints(totalPoints);
      toast({
        title: "Erro ao atualizar checklist",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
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
      <div className="max-w-3xl mx-auto p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-bold mb-2">Checklist Diário</h1>
          <p className="text-muted-foreground">
            Complete suas atividades diárias e ganhe pontos
          </p>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Hoje - {format(new Date(), "dd 'de' MMMM", { locale: ptBR })}</CardTitle>
                <CardDescription className="mt-1">
                  Marque as atividades que você completou hoje
                </CardDescription>
              </div>
              <Badge variant="secondary" className="text-lg px-4 py-2">
                <Trophy className="h-4 w-4 mr-2" />
                {totalPoints} pts
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {CHECKLIST_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between p-4 rounded-lg border hover-elevate"
                  data-testid={`checklist-item-${item.key}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="p-2 rounded-md bg-primary/10">
                      <Icon className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <Label htmlFor={item.key} className="text-base font-medium cursor-pointer">
                        {item.label}
                      </Label>
                      <p className="text-sm text-muted-foreground">+{item.points} pontos</p>
                    </div>
                  </div>
                  <Switch
                    id={item.key}
                    checked={checklist[item.key] || false}
                    onCheckedChange={() => toggleChecklistItem(item.key, item.points)}
                    disabled={saving}
                    data-testid={`switch-${item.key}`}
                  />
                </div>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
