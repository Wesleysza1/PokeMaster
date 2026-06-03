# Game Design Document: PokeMaster

**Status:** Versão 1.0 (Definição de MVP)

**Arquitetura Base:** Server-Side State Machine (Next.js + NestJS/FastAPI)

---

## 1. Visão Geral do Jogo

**PokeMaster** é um jogo de estratégia em turnos para navegador que funde as mecânicas clássicas de batalha de Pokémon com a estrutura ramificada e progressiva de um *roguelite*. O objetivo do jogador é guiar seu time por rotas temáticas, enfrentando desafios gerados proceduralmente, coletando PokéDollars e montando uma *build* resiliente para derrotar os Líderes de Ginásio e, eventualmente, a Elite Four.

---

## 2. O Core Loop (Loop Principal)

```
[Escolha do Starter] ──> [Navegar pelo Mapa de Rotas] ──> [Tomar Decisão de Nó]
                               ▲                               │
                               │                               ▼
                        [Aplicar Recompensas] ◄─── [Combate ou Evento]
                               │
                        (Se Time Desmaiar)
                               │
                               ▼
                        [Game Over / Meta-Progressão]

```

---

## 3. Estrutura do Mapa e Nós (Estilo Slay the Spire)

O progresso do jogo é visualizado através de uma árvore ramificada. O fundo da tela reflete esteticamente as rotas clássicas do universo Pokémon correspondentes ao estágio atual (ex: Rota 1 e 2 antes do primeiro ginásio).

### Tipos de Nós Disponíveis no Mapa

| Ícone / Tipo | Nome do Nó | Descrição e Mecânica | Recompensa Base |
| --- | --- | --- | --- |
| 🌿 | **Selvagem** | Combate contra um Pokémon da rota. | XP + PokéDollars + Opção de Captura (Draft livre para a Box) |
| 🪓 | **Treinador** | Combate contra NPC (Youngster, Lass, etc.). | Alto XP + PokéDollars + Chance de Item Equipável |
| 🎯 | **Equipe Vilã** | Combate elite (Rocket, Magma, Galactic, etc.). | Drop de itens raros / Buffs temporários |
| 🏥 | **PokéCenter** | Área de descanso segura. | Cura 100% de HP/PP de todo o time de graça |
| 💰 | **Loja** | Parada para comércio. | Compra de itens equipáveis e consumíveis com PokéDollars |
| 🔁 | **Trade (Troca)** | Evento de NPC interativo. | Permite escolher um Pokémon seu e trocá-lo por outro aleatório |
| 👑 | **Líder de Ginásio** | Chefe final do mapa/rota. | Insígnia (Badge) + Desbloqueia a próxima Rota (Meta do mapa) |

Obs: Para os nós é interessante utilizar sprites do game, como as "moitas" para selvagens, sprite do treinador, pokecenter, loja e etc. 

Obs²: Para pokemons selvagens, precisamos ter uma forma de controlar quais pokemons aparecem em quais rotas e qual a chance dele aparecer.

---

## 4. Sistemas e Mecânicas de Jogo

### Progressão In-Run (Dentro da Partida)

* **Economia de PokéDollars:** Ganho fixo em vitórias. Usado estritamente dentro daquela run na Loja.
* **Níveis e Evolução:** Pokémon ganham XP baseado na derrota dos inimigos. Evoluções acontecem automaticamente ao atingir o nível necessário do universo canônico.
* **Sistema de Box:** O jogador pode ter mais de 6 Pokémons. Fora de combate (no menu do mapa), ele pode gerenciar o time principal e mover Pokémons para a Box. Durante "eventos" e nós de combate, a troca é bloqueada.
* **Itens Equipáveis:** Pokémons podem segurar itens que dão boosts passivos (ex: *Leftovers* curando HP por turno, *Choice Band* subindo ataque). Dropam de treinadores ou são comprados.

### Progressão Meta (Fora da Partida - Roguelite)

* **Pokédex Permanente:** Um registro global. Pokémons já capturados em qualquer run ganham um ícone de Pokébola ao aparecerem como selvagens em runs futuras.
* **Desbloqueios Globais:** Ao falhar ou vencer uma run, a pontuação se converte em XP de Conta, liberando novos itens equipáveis e habilidades passivas globais que entrarão na tabela de *loot* das próximas tentativas.
* **Starters Fixos:** Alinhados com os jogos oficiais, os iniciais disponíveis no começo da run são sempre os mesmos (padrão de gerações), sem mutações na seleção inicial.

---

## 5. Diretrizes Arquiteturais (Foco em Engenharia)

* **Engine Segura:** A validação de HP, dano, ganho de XP e legitimidade do inventário/time acontece estritamente no backend. O cliente apenas renderiza as respostas e envia intenções (ações).
* **Persistência Dupla:** Jogadores deslogados têm o estado do Zustand espelhado no `LocalStorage`. Ao fazer login, a sessão sincroniza os dados da run e a Pokédex com o PostgreSQL no Supabase.

Com certeza! Pensar em responsividade desde o "Day 1" é o que separa um projeto amador de um produto de alta qualidade. Para jogos casuais de navegador, a maior parte do tráfego vem do mobile (o pessoal joga no transporte público, em filas ou deitado no sofá).

Se você deixar para aplicar responsividade só no final, vai ter que refazer toda a estrutura de componentes do Next.js. O segredo aqui é adotar uma abordagem **Mobile-First** na UI, usando o Tailwind CSS a nosso favor.

Precisamos incluir isso tanto no GDD quanto no Roteiro. Veja abaixo os trechos exatos que você deve somar aos seus documentos:

### 5.1 Diretrizes de UI/UX e Responsividade

* **Abordagem Mobile-First:** A interface será projetada prioritariamente para telas de smartphones e escalada elegantemente para resoluções de Desktop.
* **Orientação do Jogo:** O jogo será executado estritamente em modo **Portrait (Vertical)** no mobile. Isso permite jogar confortavelmente com apenas uma mão.
* **Layout Adaptativo (Flexbox/Grid):**
* *Mobile (Vertical):* A tela de combate/mapa fica no topo, e os botões de ação/menus ficam na metade inferior (estilo Nintendo DS).
* *Desktop (Horizontal):* O mapa/combate fica centralizado ou à esquerda, e os menus/dados do time expandem-se para as laterais.

* **Touch-Friendly:** Botões de ataque e nós do mapa devem ter uma área de clique de no mínimo `44x44px` para evitar toques acidentais em telas menores.