import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { AppNavbar } from "@/components/AppNavbar";
import NotFound from "@/pages/not-found";
import LoginPage from "@/pages/login";
import ChatsPage from "@/pages/chats";
import TrilhasPage from "@/pages/trilhas";
import TrilhaDetailPage from "@/pages/trilha-detail";
import ChecklistPage from "@/pages/checklist";
import RankingPage from "@/pages/ranking";
import EnviarVideoPage from "@/pages/enviar-video";
import CorrecoesPage from "@/pages/correcoes";
import CorrecaoDetailPage from "@/pages/correcao-detail";
import { Loader2 } from "lucide-react";

function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!user) {
    return <Redirect to="/login" />;
  }

  return (
    <div className="min-h-screen bg-background">
      <AppNavbar />
      <Component />
    </div>
  );
}

function Router() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <Switch>
      <Route path="/login">
        {user ? <Redirect to="/chats" /> : <LoginPage />}
      </Route>

      <Route path="/">
        {user ? <Redirect to="/chats" /> : <Redirect to="/login" />}
      </Route>

      <Route path="/chats">
        <ProtectedRoute component={ChatsPage} />
      </Route>

      <Route path="/trilhas">
        <ProtectedRoute component={TrilhasPage} />
      </Route>

      <Route path="/trilha/:id">
        <ProtectedRoute component={TrilhaDetailPage} />
      </Route>

      <Route path="/checklist">
        <ProtectedRoute component={ChecklistPage} />
      </Route>

      <Route path="/ranking">
        <ProtectedRoute component={RankingPage} />
      </Route>

      <Route path="/enviar-video">
        <ProtectedRoute component={EnviarVideoPage} />
      </Route>

      <Route path="/correcoes">
        <ProtectedRoute component={CorrecoesPage} />
      </Route>

      <Route path="/correcao/:id">
        <ProtectedRoute component={CorrecaoDetailPage} />
      </Route>

      <Route component={NotFound} />
    </Switch>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Router />
            <Toaster />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
