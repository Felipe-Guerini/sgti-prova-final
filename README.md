# SGTI - Sistema de Gestão de Tarefas Inteligente

Aplicação desenvolvida como Prova Prática de Desenvolvimento Web Full Stack.

## 🛠 Tecnologias Utilizadas
- **Framework:** Next.js 14+ (App Router)
- **Estilização:** Tailwind CSS
- **Banco de Dados:** NeonDB (PostgreSQL) com Prisma ORM
- **Inteligência Artificial:** Google Gemini API (gemini-2.5-flash)

## 🚀 Como executar o projeto
1. Clone este repositório:
   `git clone https://github.com/SEU_USUARIO/sgti-prova-final.git`
2. Instale as dependências:
   `npm install`
3. Configure o arquivo `.env` baseado no `.env.example`.
4. Sincronize o banco de dados:
   `npx prisma db push`
5. Inicie o servidor:
   `npm run dev`

## ⚙️ Decisões Técnicas
- **Dashboard Unificado:** A aplicação foi estruturada como uma Single-Page Application (SPA) na rota raiz (`/`). Esta decisão visa proporcionar uma experiência de usuário (UX) mais fluida, onde o gerenciamento de tarefas e os detalhes (com análise de IA) ocorrem no mesmo contexto, eliminando carregamentos desnecessários de página.
- **Integração IA:** A análise inteligente é processada via Route Handler (`/api/tasks/[id]/ai-suggest`). O prompt foi desenhado para retornar um JSON estruturado e as interações são persistidas na tabela `AiLog` para fins de histórico e auditoria.
- **Segurança:** Autenticação via JWT com senhas hasheadas e proteção de rotas API para garantir que o usuário só acesse seus próprios dados.

## 📝 Comandos de Infraestrutura
- O schema do banco de dados foi aplicado com o comando: `npx prisma db push`.