# Documento de Arquitetura Técnica: PokeMaster

Este documento especifica a infraestrutura, a stack de tecnologia e a estratégia de implantação para o MVP do projeto PokeMaster, priorizando custo zero (**FinOps**) e segurança desde o primeiro dia (**DevSecOps**).

## 1. Visão Geral da Stack

| Camada | Tecnologia | Provedor (Free Tier) | Limites / Capacidade do Plano Free |
| --- | --- | --- | --- |
| **Frontend & API** | Next.js (App Router) & TypeScript | **Vercel** | 100 GB de largura de banda/mês + Execução Serverless inclusa. |
| **Gerência de Estado** | Zustand (Client) | Navegador | N/A (Executado na máquina do usuário). |
| **Banco de Dados** | PostgreSQL | **Supabase** | 500 MB de armazenamento em disco (Suficiente para milhares de saves). |
| **Autenticação** | Supabase Auth (OAuth / JWT) | **Supabase** | Até 50.000 usuários ativos mensais (MAU). |
| **CI/CD & Sec** | GitHub Actions + Snyk | **GitHub / Snyk** | 2.000 minutos de pipeline/mês + Scan de vulnerabilidades gratuito. |

---

## 2. Desenho de Arquitetura Serverless (Custo Zero)

Para evitar os custos (ou as limitações de latência) de manter um container Docker rodando 24/7 em um ecossistema pago, a arquitetura do PokeMaster será **100% orientada a eventos e Serverless**:

```
[ Usuário / Browser ]
        │
        ▼ (Requests HTTPS / Estado via Zustand)
[ Vercel Edge / Serverless Functions ]  <─── (CI/CD via GitHub Actions + Snyk)
        │
        ├──> [ Lógica de Turnos e Validação (Server-Side) ]
        │
        ▼ (Conexão Segura via Pooling)
[ Supabase Cloud ] 
        ├──> PostgreSQL (Tabelas de Usuários, Saves e Pokédex)
        └──> GoTrue Auth (Gerenciador de Sessão)

```

### Por que essa abordagem funciona no plano Free?

1. **Sem Cold Start perceptível:** A Vercel executa as rotas de backend em funções que sobem instantaneamente na Edge, garantindo que o cálculo das batalhas seja imediato.
2. **Abstração de Infra:** Não precisamos gerenciar clusters, VPCs ou instâncias EC2. O foco é puramente no código.

---

## 3. Estratégia de Segurança e Dados (DevSecOps Mindset)

Mesmo sendo um projeto focado no plano gratuito, aplicaremos boas práticas para garantir a integridade do ecossistema:

* **Validação Estrita no Servidor:** O client-side apenas envia a intenção da ação (ex: `{ action: "use-move", moveId: "thunderbolt" }`). As Server Actions do Next.js buscam o estado atual da run no banco/memória, recalculam o dano e atualizam o estado. O jogador não consegue "forçar" um dano customizado.
* **Gerenciamento de Segredos:** Chaves de API e strings de conexão do Supabase serão injetadas via **Environment Variables** diretamente no painel da Vercel, nunca expostas no repositório público.
* **Segurança de Dependências:** Integração automatizada com o **Snyk** no repositório do GitHub para garantir que nenhum pacote npm adicionado possua vulnerabilidades conhecidas de injeção ou negação de serviço.
* **Otimização do PostgreSQL:** Como o limite do Supabase é de 500 MB, os dados das runs ativas serão normalizados e salvos em formatos compactados (JSONB se necessário), garantindo que a base aguente uma escala volumosa de usuários sem estourar a cota.