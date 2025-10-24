# JornadaApp - Plataforma de Ensino de Violão

Uma plataforma completa de ensino de violão com chat realtime, trilhas de vídeo, feedback interativo e gamificação.

## Stack Tecnológico

### Frontend
- React com TypeScript
- TailwindCSS + Shadcn UI
- Wouter (routing)
- TanStack Query (state management)
- React Player (player de vídeos YouTube)
- Emoji Picker React
- **Supabase Client (auth + realtime + RLS)** - Acesso direto com Row Level Security

### Backend
- Node.js + Express
- Supabase Admin (operações privilegiadas)
- **Middleware de autenticação JWT**
- **RBAC (Role-Based Access Control)**
- Google Calendar API
- TypeScript

### Arquitetura de Segurança
- **Frontend → Supabase diretamente**: Para operações CRUD comuns (mensagens, trilhas, checklist, etc)
  - Protegido por Row Level Security (RLS) policies no Supabase
  - Usuários autenticados só acessam seus próprios dados
- **Frontend → Backend API**: Apenas para operações administrativas que requerem privilégios elevados
  - Criação de trilhas (mentor)
  - Dar feedback em vídeos (mentor)
  - Integração Google Calendar (mentor)
  - Protegido por middleware JWT + RBAC

## Funcionalidades MVP

### 1. Sistema de Chat (WhatsApp-style)
- Chat em tempo real usando Supabase Realtime
- Grupos pré-definidos: Geral, Edificação, Dúvidas
- Grupos por caravana
- Mensagens privadas
- Upload de arquivos (imagens, PDFs)
- Emoji picker
- Indicadores de leitura

### 2. Trilhas de Conteúdo
- Mentores criam trilhas de vídeos do YouTube
- Alunos assistem vídeos em ordem
- Marcação de vídeos como assistidos
- Sistema de pontuação (+10 pontos por vídeo)

### 3. Sistema de Feedback com Timeline
- Alunos enviam links de vídeos YouTube para correção
- Mentores assistem e marcam timestamps com comentários
- Timeline interativa: clique no comentário para ir direto no momento do vídeo
- Status de correção (aguardando/revisado)

### 4. Checklist Diário Gamificado
- 5 atividades diárias:
  - Treino de acordes (+10 pts)
  - Treino de ritmo (+10 pts)
  - Repertório (+10 pts)
  - Aula gravada (+10 pts)
  - Tocar na igreja (+20 pts)
- Histórico de progresso
- Pontos acumulados

### 5. Sistema de Rankings
- Ranking global de alunos
- Ranking de caravanas
- Ranking individual da caravana
- Reset mensal (configurável via cron)

### 6. Recomendações de Vídeos
- Mentores recomendam vídeos específicos para alunos
- Notificações de novas recomendações
- Rastreamento de progresso

### 7. Integração Google Calendar
- Agendamento de aulas
- Eventos da escola
- Sincronização com Google Meet

## Configuração do Supabase

### 1. Criar Projeto no Supabase
1. Acesse [supabase.com](https://supabase.com)
2. Crie um novo projeto
3. Anote a URL e as API Keys (Settings → API):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY` (chave pública)
   - `SUPABASE_SERVICE_ROLE_KEY` (chave privada - apenas backend)

### 2. Executar o Schema SQL
1. No Supabase Dashboard, vá em SQL Editor
2. Cole o conteúdo do arquivo `supabase-schema.sql`
3. Execute o script completo
   - Cria todas as tabelas
   - Configura Row Level Security (RLS)
   - Define policies de acesso
   - Cria funções para pontuação

### 3. Configurar Storage
1. Vá em Storage → Create bucket
2. Crie um bucket chamado "attachments"
3. Configurar políticas RLS:
   ```sql
   -- Usuários podem fazer upload de arquivos
   CREATE POLICY "Users can upload files"
   ON storage.objects FOR INSERT
   WITH CHECK (bucket_id = 'attachments' AND auth.uid() IS NOT NULL);

   -- Todos podem ler arquivos públicos
   CREATE POLICY "Public files are readable"
   ON storage.objects FOR SELECT
   USING (bucket_id = 'attachments');
   ```

### 4. Configurar Realtime
1. Vá em Database → Replication
2. Ative replicação para a tabela `messages`
3. Isso habilita chat em tempo real via Supabase Realtime

### 5. Habilitar Authentication
1. Vá em Authentication → Providers
2. Habilite Email Authentication
3. Configure Site URL e Redirect URLs
4. **IMPORTANTE**: Após signup, o perfil do usuário é criado automaticamente via trigger ou pelo frontend

### 6. Seeds Iniciais

**IMPORTANTE**: Execute no SQL Editor do Supabase (admin):
```sql
-- Criar grupos padrão
INSERT INTO groups (nome, tipo) VALUES 
  ('Bate-Papo Geral', 'geral'),
  ('Edificação', 'edificacao'),
  ('Dúvidas', 'duvidas');

-- Criar caravanas de exemplo
INSERT INTO caravanas (nome) VALUES 
  ('Caravana Alpha'),
  ('Caravana Beta'),
  ('Caravana Gamma');
```

**Nota**: Usuários podem se adicionar aos grupos públicos (geral, edificação, dúvidas) automaticamente via frontend. Grupos privados e de caravana devem ser gerenciados por mentores.

## Segurança e Autenticação

### Row Level Security (RLS)
O Supabase usa RLS para proteger os dados. As políticas configuradas no schema garantem que:
- Usuários só veem mensagens de grupos aos quais pertencem
- Usuários só podem editar seus próprios perfis
- Vídeos e feedback são visíveis apenas para seus autores
- Mentores têm permissões elevadas via políticas específicas

### Autenticação no Backend
Para rotas administrativas que precisam de privilégios elevados:
1. O frontend envia o JWT do Supabase no header `Authorization: Bearer <token>`
2. O middleware `authenticateUser` valida o token
3. O middleware `requireRole` verifica se o usuário tem permissão
4. Apenas então a operação é executada

Exemplo de chamada protegida:
```typescript
const token = supabase.auth.session()?.access_token;
const response = await fetch('/api/tracks', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify(trackData)
});
```

## Variáveis de Ambiente

Já configuradas via Replit Secrets:
- `SUPABASE_URL`: URL do projeto Supabase
- `SUPABASE_ANON_KEY`: Chave pública (anon) do Supabase
- `SUPABASE_SERVICE_ROLE_KEY`: Chave de serviço (backend)

## Executar o Projeto

O projeto está configurado para rodar automaticamente no Replit. O workflow "Start application" executa:

```bash
npm run dev
```

Isso inicia:
- Backend Express na porta 5000
- Frontend Vite (HMR) servido pelo mesmo servidor
- WebSocket server em /ws

## Estrutura do Projeto

```
/
├── client/               # Frontend React
│   ├── src/
│   │   ├── components/  # Componentes reutilizáveis
│   │   ├── contexts/    # Context providers (Auth, Theme)
│   │   ├── lib/         # Utilidades (supabase client, etc)
│   │   ├── pages/       # Páginas da aplicação
│   │   └── App.tsx      # Router principal
│   └── index.html
├── server/              # Backend Express
│   ├── routes.ts        # Endpoints da API
│   ├── supabase.ts      # Cliente Supabase (admin)
│   ├── google-calendar.ts # Integração Google Calendar
│   └── index.ts         # Servidor principal
├── shared/              # Código compartilhado
│   └── schema.ts        # Tipos TypeScript + Schemas Drizzle
├── supabase-schema.sql  # Schema SQL do banco
└── design_guidelines.md # Guia de design da UI
```

## Níveis de Usuário (RBAC)

- **aluno**: Acesso básico (chat, trilhas, checklist, envio de vídeos)
- **lider_caravana**: Gerencia chat da caravana
- **cva_lite**: Acesso a estatísticas
- **cva_pro**: Acesso a materiais exclusivos
- **mentor**: Acesso total (criar trilhas, dar feedback, recomendar vídeos)

## Próximos Passos (Fase 2)

- [ ] Badges automáticos por conquistas
- [ ] Gamificação avançada de acordes
- [ ] IA para correção vocal/violão
- [ ] Loja de pontos
- [ ] Desafios semanais em caravana
- [ ] Notificações push
- [ ] App mobile (React Native)
- [ ] Gravação de áudio inline

## Suporte

Para questões ou suporte, entre em contato com a equipe da Jornada no Violão.
