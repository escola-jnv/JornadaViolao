# JornadaApp - Jornada no Violão

## Visão Geral
Plataforma completa de ensino de violão com interface estilo WhatsApp, desenvolvida para a escola "Jornada no Violão". Combina chat em tempo real, sistema de trilhas de aprendizado, feedback interativo com timeline de vídeos e gamificação.

## Arquitetura

### Frontend
- React + TypeScript com Wouter para roteamento
- TailwindCSS + Shadcn UI para componentes
- Tema dark inspirado no WhatsApp
- TanStack Query para gerenciamento de estado
- Supabase Client para auth e realtime
- React Player para vídeos do YouTube

### Backend
- Express.js com TypeScript
- Supabase para:
  - PostgreSQL (banco de dados)
  - Authentication (auth de usuários)
  - Realtime (chat ao vivo)
  - Storage (arquivos)
- WebSocket server para chat adicional
- Google Calendar API integrada via Replit Connector

### Banco de Dados (Supabase)
Principais tabelas:
- `users` - Perfis de usuários com níveis (aluno, mentor, etc)
- `groups` - Grupos de chat (geral, edificação, dúvidas, caravanas)
- `messages` - Mensagens de chat
- `content_tracks` - Trilhas de vídeos
- `track_videos` - Vídeos dentro de trilhas
- `video_submissions` - Vídeos enviados para correção
- `video_feedback` - Feedback com timestamps
- `daily_checklist` - Checklist diário
- `video_progress` - Progresso em trilhas
- `caravanas` - Grupos de alunos

## Funcionalidades Principais

### 1. Chat Realtime (WhatsApp-style)
- Interface familiar tipo WhatsApp
- Sidebar com lista de conversas
- Bubbles de mensagem (enviadas em verde)
- Upload de arquivos (imagens, PDFs)
- Emoji picker
- Grupos pré-definidos e caravanas

### 2. Trilhas de Aprendizado
- Mentores criam trilhas de vídeos YouTube
- Vídeos ordenados sequencialmente
- Player embutido
- Botão "Marcar como Assistido" (+10 pontos)
- Indicadores de progresso

### 3. Feedback com Timeline
- Alunos enviam links do YouTube
- Mentores marcam timestamps com comentários
- Timeline interativa: clique para pular no vídeo
- Sistema de status (aguardando → revisado)

### 4. Gamificação
- Checklist diário com 5 atividades
- Sistema de pontuação
- Rankings (alunos e caravanas)
- Progresso visual

### 5. Integração Google Calendar
- Criar eventos/aulas
- Visualizar próximos eventos
- Sincronização com Google Meet

## Sistema RBAC

- **aluno**: Chat, trilhas, checklist, envio de vídeos
- **lider_caravana**: + Gerenciar chat da caravana
- **cva_lite**: + Estatísticas
- **cva_pro**: + Materiais exclusivos
- **mentor**: + Criar trilhas, dar feedback, recomendar vídeos

## Estrutura de Páginas

- `/login` - Autenticação Supabase
- `/chats` - Interface de chat principal
- `/trilhas` - Lista de trilhas
- `/trilha/:id` - Visualizar trilha específica
- `/checklist` - Checklist diário
- `/ranking` - Rankings (alunos e caravanas)
- `/enviar-video` - Enviar vídeo para correção
- `/correcoes` - Lista de correções
- `/correcao/:id` - Ver feedback detalhado

## Configuração

### Secrets (já configurados)
- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`

### Setup do Supabase
1. Execute `supabase-schema.sql` no SQL Editor
2. Crie bucket "attachments" no Storage
3. Habilite Realtime na tabela `messages`
4. Configure Row Level Security policies

### Google Calendar
Já integrado via Replit Connector `conn_google-calendar_01K8BKJYGN890M2YBSAEGQ4NG1`

## Design System

Baseado em `design_guidelines.md`:
- Paleta de cores dark (tema WhatsApp)
- Tipografia: Inter, Segoe UI
- Espaçamento consistente
- Componentes Shadcn
- Bubbles de mensagem customizadas
- Scrollbars estilizadas

## Mudanças Recentes
- 2025-10-24: Implementação inicial completa
  - Schema de dados completo
  - Todos componentes frontend
  - Endpoints de API
  - Integração Supabase + Google Calendar
  - Sistema de autenticação
  - Chat realtime

## Próximas Melhorias (Backlog)
- Badges de conquistas
- IA para correção de técnica
- Loja de pontos
- Desafios semanais
- Notificações push
- App mobile

## Notas de Desenvolvimento

### Variáveis de Ambiente no Frontend
As variáveis do Supabase são injetadas via endpoint `/api/config` no backend para evitar problemas com build do Vite.

### WebSocket
Server WebSocket em `/ws` para chat adicional (além do Supabase Realtime). Usado para broadcasts instantâneos.

### RLS Policies
Row Level Security ativado em todas as tabelas. Usuários só veem dados aos quais têm acesso baseado em `supabase_user_id`.

## Comandos Úteis

```bash
# Desenvolvimento (já configurado no workflow)
npm run dev

# Instalar nova dependência
# Use packager_tool via Replit Agent
```

## Troubleshooting

### Chat não atualiza em tempo real
- Verifique se Realtime está habilitado na tabela `messages`
- Confirme que o WebSocket está conectado

### Erro de autenticação
- Verifique se SUPABASE_URL e SUPABASE_ANON_KEY estão corretos
- Confirme que o usuário está no banco `users` com `supabase_user_id`

### Vídeos não carregam
- Confirme que a URL do YouTube está correta
- Verifique se React Player está instalado

## Contato
Projeto desenvolvido para Jornada no Violão
