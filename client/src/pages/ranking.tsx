import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/contexts/AuthContext";
import { Trophy, Medal, Award, Loader2, Crown } from "lucide-react";
import type { User, Caravana } from "@shared/schema";

export default function RankingPage() {
  const { profile } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [caravanas, setCaravanas] = useState<Caravana[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRankings();
  }, []);

  const loadRankings = async () => {
    try {
      const { data: usersData, error: usersError } = await supabase
        .from("users")
        .select("*")
        .order("pontuacao_total", { ascending: false })
        .limit(50);

      if (usersError) throw usersError;
      setUsers(usersData || []);

      const { data: caravanasData, error: caravanasError } = await supabase
        .from("caravanas")
        .select("*")
        .order("pontuacao_total", { ascending: false });

      if (caravanasError) throw caravanasError;
      setCaravanas(caravanasData || []);
    } catch (error) {
      console.error("Error loading rankings:", error);
    } finally {
      setLoading(false);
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

  const getRankIcon = (position: number) => {
    if (position === 1) return <Crown className="h-5 w-5 text-yellow-500" />;
    if (position === 2) return <Medal className="h-5 w-5 text-gray-400" />;
    if (position === 3) return <Award className="h-5 w-5 text-amber-600" />;
    return null;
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
        <div>
          <h1 className="text-3xl font-bold mb-2">Rankings</h1>
          <p className="text-muted-foreground">
            Acompanhe os melhores alunos e caravanas
          </p>
        </div>

        <Tabs defaultValue="alunos" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="alunos" data-testid="tab-students">
              <Trophy className="h-4 w-4 mr-2" />
              Alunos
            </TabsTrigger>
            <TabsTrigger value="caravanas" data-testid="tab-caravanas">
              <Trophy className="h-4 w-4 mr-2" />
              Caravanas
            </TabsTrigger>
          </TabsList>

          <TabsContent value="alunos" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Ranking Global de Alunos</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {users.map((user, index) => {
                    const position = index + 1;
                    const isCurrentUser = user.id === profile?.id;

                    return (
                      <div
                        key={user.id}
                        className={`flex items-center gap-4 p-4 rounded-lg border ${
                          isCurrentUser ? "bg-accent border-primary" : ""
                        } hover-elevate`}
                        data-testid={`rank-user-${user.id}`}
                      >
                        <div className="flex items-center justify-center w-8">
                          {getRankIcon(position) || (
                            <span className="text-lg font-bold text-muted-foreground">
                              {position}
                            </span>
                          )}
                        </div>

                        <Avatar className="h-12 w-12">
                          <AvatarImage src={user.foto_url || undefined} />
                          <AvatarFallback className="bg-primary text-primary-foreground">
                            {getInitials(user.nome)}
                          </AvatarFallback>
                        </Avatar>

                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold truncate">{user.nome}</h4>
                          <p className="text-sm text-muted-foreground capitalize">
                            {user.nivel}
                          </p>
                        </div>

                        <Badge variant="secondary" className="text-base px-3 py-1">
                          {user.pontuacao_total} pts
                        </Badge>
                      </div>
                    );
                  })}

                  {users.length === 0 && (
                    <div className="text-center py-12">
                      <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                      <p className="text-muted-foreground">Nenhum aluno no ranking ainda</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="caravanas" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Ranking de Caravanas</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {caravanas.map((caravana, index) => {
                    const position = index + 1;
                    const isUserCaravana = caravana.id === profile?.caravana_id;

                    return (
                      <div
                        key={caravana.id}
                        className={`flex items-center gap-4 p-4 rounded-lg border ${
                          isUserCaravana ? "bg-accent border-primary" : ""
                        } hover-elevate`}
                        data-testid={`rank-caravana-${caravana.id}`}
                      >
                        <div className="flex items-center justify-center w-8">
                          {getRankIcon(position) || (
                            <span className="text-lg font-bold text-muted-foreground">
                              {position}
                            </span>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold truncate">{caravana.nome}</h4>
                        </div>

                        <Badge variant="secondary" className="text-base px-3 py-1">
                          {caravana.pontuacao_total} pts
                        </Badge>
                      </div>
                    );
                  })}

                  {caravanas.length === 0 && (
                    <div className="text-center py-12">
                      <Trophy className="h-12 w-12 mx-auto text-muted-foreground mb-4 opacity-50" />
                      <p className="text-muted-foreground">Nenhuma caravana no ranking ainda</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
