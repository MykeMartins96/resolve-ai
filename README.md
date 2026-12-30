# ResolveAI — Central Inteligente de Atendimento

Aplicação de portfólio para equipes que precisam reunir solicitações dispersas, priorizar atendimentos e investigar problemas recorrentes. O perfil de administrador e os registros iniciais são demonstrativos.

## Recursos

- Dashboard com indicadores, filtros de período na evolução, gráficos interativos e chamados recentes. A evolução agrupa os chamados pela data de criação e considera o status atual entre os criados no dia.
- Chamados com cadastro, pesquisa, filtros combinados, detalhes, edição, exclusão confirmada e análise revisável. Aplicar salva o texto da sugestão. Prioridade, categoria e status permanecem sob controle do atendente.
- Clientes com histórico, pesquisa e cadastro local. A primeira visita importa usuários do JSONPlaceholder. Em caso de falha, use **Importar exemplos**. Depois do sucesso, a importação fica desativada. Transfira os chamados antes de remover um cliente vinculado.
- Chat com histórico local, sugestões iniciais e cópia de respostas. Configurações com tema persistente e indicação do modo da IA.

## Instalação e execução

Use Node.js 24 e npm na pasta que contém package.json.

```sh
npm ci
npm run dev
```

Abra o endereço indicado pelo Vite. Para reproduzir os testes, mantenha o Vite em http://127.0.0.1:5173 com o modo demonstrativo ativo. Use npm run dev -- --host 127.0.0.1 e execute em outro terminal os comandos abaixo. O Playwright usa /usr/bin/chromium por padrão. Defina CHROME com o caminho do executável em outros sistemas.

```sh
npm run lint
npm test
npm run build
```

O build verifica TypeScript e gera dist/. Os testes de navegador usam um contexto isolado e simulam a API de clientes. O teste do endpoint substitui a chamada ao Google por respostas controladas.

## Arquitetura

React, TypeScript, Vite, HTML5, CSS3, styled-components e Inter. React Router DOM controla a navegação. React Hook Form valida os formulários, React Hot Toast apresenta feedback e Lucide React fornece os ícones. Recharts calcula a apresentação dos dados locais. Axios acessa APIs REST.

- src/main.tsx reúne layout, rotas e estado compartilhado.
- src/components e src/pages contêm componentes reutilizáveis e telas.
- src/services concentra persistência, exemplos, importação e seleção do serviço de IA.
- api/gemini.js é uma função de servidor para Vercel.

```mermaid
flowchart TD
  U[Usuário] --> R[React e React Router]
  R --> D[Dashboard]
  R --> T[Chamados]
  R --> C[Clientes]
  R --> A[Assistente IA]
  R --> P[Configurações]
  D & T & C & P --> H[Contexto e hooks]
  H --> L[LocalStorage]
  C --> X[Axios] --> J[JSONPlaceholder]
  T & A --> S{Endpoint configurado?}
  S -->|Sim| E[Axios e função de servidor] --> G[Google Gemini]
  S -->|Não| M[Simulação local]
  G & M --> V[Resposta para revisão]
```

### Fluxo de atendimento

```mermaid
flowchart TD
  D[Dashboard] --> N[Novo chamado] --> C[Selecionar cliente]
  C --> P[Descrever e classificar] --> S[Salvar]
  S --> A[Analisar com IA] --> R{Aprovar sugestão?}
  R -->|Sim| T[Aplicar sugestão]
  R -->|Não| E[Editar ou descartar]
  T & E --> I[Marcar em andamento]
  I --> F[Resolver] --> D
```

### Modelo de dados

O chamado referencia o cliente por ID. A última sugestão aceita fica incorporada ao chamado. As datas usam milissegundos Unix.

```mermaid
erDiagram
  CUSTOMER ||--o{ TICKET : possui
  CUSTOMER {
    string id PK
    string name
    string email
    string phone
    string company
    boolean demo
  }
  TICKET {
    number id PK
    string customerId FK
    string title
    string description
    string category
    string priority
    string status
    number createdAt
    number updatedAt
    string solution
    boolean demo
  }
```

## IA e segurança

Com VITE_AI_API_URL vazia, a aplicação usa regras locais por palavras-chave e contagens de categorias. A simulação não interpreta contexto livre nem confirma causas. Cada pergunta é independente. O histórico serve para consulta.

Para ativar o Gemini, configure GEMINI_API_KEY somente no servidor da função. Copie .env.example para .env.local e preencha VITE_AI_API_URL apenas com o endereço HTTPS público do endpoint. Reinicie o Vite. O Vite isolado não executa funções da Vercel. Para testar a função localmente use a CLI da Vercel com vercel dev. Em origens diferentes, configure CORS no servidor para a origem da aplicação.

A função recebe POST JSON com message e stats e retorna JSON com reply. A análise envia título e descrição do chamado, ou a pergunta do chat, e totais por categoria. Remova informações sensíveis antes do envio. O indicador de configuração não testa disponibilidade.

O armazenamento é local ao navegador, sem autenticação, sincronização ou backup. Limpar os dados do site apaga alterações. Use exemplos fictícios. Antes de abrir uma integração paga ao público, proteja a função com autenticação e limites de requisições e configure cotas no Google. Nunca use prefixo VITE_ para segredos.

## Publicação na Vercel

1. Versione a pasta pelo Git e envie a um repositório GitHub sem arquivos .env privados.
2. Em Add New Project, importe o repositório e selecione a pasta que contém package.json como raiz.
3. Escolha Vite, npm run build e saída dist. O vercel.json direciona rotas da aplicação para index.html e preserva /api.
4. Para demonstração, deixe as variáveis ausentes. Para a integração protegida, cadastre GEMINI_API_KEY no servidor e VITE_AI_API_URL com /api/gemini na mesma origem.
5. Execute Deploy. Após alterações nas variáveis, faça novo deploy. Verifique a atualização direta de /chamados e o envio de uma mensagem de teste.

## Autor

**Myke Santana Martins** — Desenvolvedor Front-End · São Paulo, Brasil

[myke.msm@gmail.com](mailto:myke.msm@gmail.com) · [GitHub](https://github.com/MykeMartins96) · [LinkedIn](https://www.linkedin.com/in/myke-santana-martins)
