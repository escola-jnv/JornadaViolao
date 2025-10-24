import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Home, AlertCircle } from "lucide-react";

export default function NotFound() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="max-w-md w-full">
        <CardContent className="pt-12 pb-8">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="p-4 rounded-full bg-muted">
              <AlertCircle className="h-12 w-12 text-muted-foreground" />
            </div>

            <div className="space-y-2">
              <h1 className="text-4xl font-bold">404</h1>
              <h2 className="text-xl font-semibold">Página não encontrada</h2>
              <p className="text-muted-foreground">
                A página que você está procurando não existe ou foi movida.
              </p>
            </div>

            <Button
              onClick={() => setLocation("/chats")}
              className="w-full max-w-xs"
              data-testid="button-go-home"
            >
              <Home className="h-4 w-4 mr-2" />
              Voltar para o Início
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
