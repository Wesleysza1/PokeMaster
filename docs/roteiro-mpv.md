# Roteiro de Implementação Atualizado: PokeMaster

## Resumo das Fases

```
[Fase 1: Infra & Setup] ──> [Fase 2: Dados & Tabelas de Spawn] ──> [Fase 3: Motor & Algoritmo RNG]
                                                                            │
[Fase 6: Deploy & Auth] ◄── [Fase 5: UI com Sprites Temáticos] ◄── [Fase 4: Loop do Mapa por Rota]

```

---

## Fase 1: Fundação & Setup (A Base)

* [ ] **Inicialização do Projeto:** Criar o repositório no GitHub e iniciar o projeto Next.js (App Router) com TypeScript e Tailwind CSS.
* [ ] **Provisionamento do Banco:** Criar o projeto gratuito no **Supabase** e guardar as credenciais locais num arquivo `.env.local`.
* [ ] **Diretório de Assets Globais:** Estruturar a pasta `/public/assets` para receber os sprites estáticos do Overworld (moita de grama alta, casinha do PokéCenter, NPC do treinador, etc.).
* [ ] **Configuração de Viewport:** Garantir as Meta Tags corretas no `layout.tsx` do Next.js para evitar o zoom automático indesejado em inputs e desabilitar o *scroll* elástico nativo do iOS/Android (`overflow-hidden`).

---

## Fase 2: Ingestão de Dados & Matriz de Spawns

* [ ] **Criação dos Tipos Globais (`types.ts`):** Definir as interfaces TypeScript estruturais para `Pokemon`, `Move`, `ActiveBattle` e `PlayerParty`.
* [ ] **Tipo da Tabela de Encontros:** Criar a interface `EncounterRate` que mapeia: `[RouteID, PokemonID, Weight/Chance]`.
* [ ] **Script de Scraping (The Seed):** Criar um script isolado em Node/TS para bater na PokéAPI e extrair os dados reduzidos dos Pokémons e movimentos.
* [ ] **Modelagem da Tabela de Rotas (JSON/DB):** Criar a semente de dados que dita quem aparece onde.
> *Exemplo prático:* Rota 1 -> Pidgey (Peso: 60 - Comum), Rattata (Peso: 35 - Incomum), Pikachu (Peso: 5 - Raro).


* [ ] **Exportação:** Salvar o resultado no banco ou em um arquivo JSON unxuto que servirá de semente (*seed*) para o nosso banco de dados.

---

## Fase 3: O Motor de Batalha & Algoritmo de Spawn (Server-Side)

* [ ] **Algoritmo de Sorteio Ponderado (Weighted Random):** No backend, criar a função que recebe a `RouteID` atual da run, lê a tabela de encontros e sorteia o Pokémon inimigo com base nos pesos definidos na Fase 2.
* [ ] **Máquina de Estado da Batalha:** Criar a lógica que gerencia o fluxo do combate: *Início do Turno -> Resolução de Velocidade -> Aplicação de Dano -> Checagem de Faint (Desmaio) -> Fim do Turno*.
* [ ] **Calculadora de Dano Básica:** Implementar a fórmula clássica reduzida (considerando os Stats de quem ataca, a Defesa de quem defende e a tabela de fraquezas/resistências de tipos).
* [ ] **IA do Inimigo Básica:** Criar um seletor simples onde o Pokémon inimigo escolhe um golpe aleatório do seu set.
* [ ] **Validador Anticheat:** Garantir que o servidor rejeite ações impossíveis.

---

## Fase 4: O Loop do Mapa Roguelike (Geração da Rota)

* [ ] **Gerador de Nós Dinâmico:** Criar uma árvore simples de nós baseada no progresso das rotas clássicas (ex: Rota 1 antes do Brock).
* [ ] **Controle de Rota Atual:** O estado da run agora precisa rastrear explicitamente qual a `RouteID` o jogador está pisando para que o nó "Selvagem" saiba de onde puxar a lista de Pokémons.
* [ ] **Gerador de Economia Básica:** Adicionar a lógica que injeta PokéDollars no saldo do jogador ao vencer um nó de combate.
* [ ] **Estado da Run (Zustand):** Criar o *store* do Zustand que mantém na memória do navegador o estado da run atual.

---

## Fase 5: Interface Visual (O Jogo Ganha Vida)

* [ ] **Tela de Seleção de Inicial:** UI limpa para o jogador clicar em um dos iniciais e dar o "Start" na run.
* [ ] **Tela do Mapa de Rotas Visual:** Em vez de ícones genéricos (como textos ou círculos), renderizar o mapa usando os sprites temáticos:
* Nó Selvagem = Sprite de Moita de Grama Alta.
* Nó Treinador = Sprite do NPC de frente.
* Nó PokéCenter = Ícone clássico do Centro Pokémon.
* Nó Loja = Ícone do PokéMart.


* [ ] **Tela de Combate Dinâmica:** Exibir os sprites animados (GIFs) do Pokémon do jogador e do adversário, além das barras de HP e botões de ataque.
* [ ] **Modais de Recompensa (O Draft):** Janela pop-up pós-vitória oferecendo a opção de adicionar o Pokémon derrotado ao time/box. **Se o jogador já capturou esse Pokémon em runs passadas, exibir o ícone da Pokébola ao lado do nome dele (Leitura da Pokédex permanente).**

* [ ] **Layout Base Responsivo:** Implementar o container principal do jogo usando classes utilitárias do Tailwind para alternar o fluxo do layout baseado no tamanho da tela (ex: `flex-col md:flex-row`).
* [ ] **Menus Condicionais:** Criar a Box de Pokémons e a Pokédex de forma que virem uma gaveta (*Drawer/Sheet*) que desliza de baixo para cima no mobile, e uma barra lateral fixa no desktop.
* [ ] **Emulação e Testes de Borda:** Validar a renderização dos sprites animados tanto em telas pequenas (iPhone SE) quanto em monitores Ultrawide.

---

## Fase 6: Persistência, Auth & Deploy (O Grand Finale)

* [ ] **Persistência Híbrida (LocalStorage):** Configurar o Zustand para salvar o estado da run atual automaticamente no navegador do usuário.
* [ ] **Integração Supabase Auth:** Adicionar o botão de "Login com GitHub/Google".
* [ ] **Sincronização em Nuvem:** Criar a trigger para salvar a run e a Pokédex direto nas tabelas do PostgreSQL caso o usuário esteja logado.
* [ ] **Deploy na Vercel:** Conectar o repositório na Vercel para realizar o deploy em ambiente de produção com SSL automático.