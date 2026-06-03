// types.ts

/**
 * Tipos elementares de Pokémon (Gen 1 e Gen 2 inclusos)
 */
export type PokemonType =
  | "normal"
  | "fire"
  | "water"
  | "grass"
  | "electric"
  | "ice"
  | "fighting"
  | "poison"
  | "ground"
  | "flying"
  | "psychic"
  | "bug"
  | "rock"
  | "ghost"
  | "dragon"
  | "steel"
  | "dark";

/**
 * Estrutura estrita de um movimento/ataque (Move)
 */
export interface Move {
  id: string; // ex: "thunderbolt"
  name: string; // ex: "Thunderbolt"
  type: PokemonType; // ex: "electric"
  power: number; // Poder base do golpe (ex: 90)
  accuracy: number; // Precisão de 0 a 100 (ex: 100)
  ppMax: number; // Quantidade máxima de uso do golpe
  category: "physical" | "special" | "status";
}

/**
 * Stats de base ou atuais de um Pokémon
 */
export interface PokemonStats {
  hp: number;
  attack: number;
  defense: number;
  spAtk: number;
  spDef: number;
  speed: number;
}

/**
 * Definição estática de uma espécie de Pokémon (vinda da PokéAPI/Seed)
 */
export interface PokemonBaseData {
  id: number; // ID da Pokédex (ex: 25 para Pikachu)
  name: string; // Nome do Pokémon
  types: PokemonType[]; // Um ou dois tipos
  baseStats: PokemonStats; // Atributos de level 1 / base
  spriteUrl: string; // URL estável do GIF animado (Showdown style)
  evolvesTo?: number; // ID do Pokémon para o qual ele evolui (opcional)
  evolutionLevel?: number; // Nível necessário para evoluir (opcional)
  learnset: {
    // Lista de golpes que ele pode aprender por nível
    level: number;
    moveId: string;
  }[];
}

export interface Item {
  id: string;
  name: string;
  price: number;
  effect: string;
  category: "consumable" | "holdable";
}

/**
 * Instância dinâmica de um Pokémon dentro de uma Run (Instanciado)
 */
export interface ActivePokemon {
  id: string;
  baseId: number;
  name: string;
  level: number;
  currentXp: number;
  currentHp: number;
  stats: PokemonStats;
  types: PokemonType[];
  moves: ActiveMove[];
  spriteUrl: string;
  equippedItem?: string;
  // Modificadores temporários de estágio de batalha (Stat Stages)
  statStages?: {
    attack: number; // ex: 0 (normal), +1 (+20%), -1 (-20%)
    defense: number;
  };
}

/**
 * Tabela de Encontros por Rota com sistema de pesos (Probability Spawn Rate)
 */
export interface EncounterRate {
  routeId: string; // ex: "route-1"
  pokemonId: number; // ID da Pokédex do monstro que spawna
  weight: number; // Peso do spawn (ex: 60 para comum, 5 para raro)
}

export interface BattleTurnLog {
  attackerName: string;
  moveName: string;
  damage: number;
  isCritical: boolean;
  effectivenessMessage?:
    | "super-effective"
    | "not-very-effective"
    | "immune"
    | null;
}

export interface BattleState {
  id: string;
  playerPokemon: ActivePokemon;
  enemyPokemon: ActivePokemon;
  status:
    | "waiting-player-input"
    | "resolving-turn"
    | "player-victory"
    | "enemy-victory";
  logs: BattleTurnLog[];
  battleType: "wild" | "trainer" | "rocket" | "boss";
}

export type NodeType =
  | "wild"
  | "trainer"
  | "rocket"
  | "pokecenter"
  | "shop"
  | "trade"
  | "boss";

export interface MapNode {
  id: string; // ex: "node-0-1" (camada-id)
  type: NodeType; // Tipo do evento
  label: string; // Nome exibido na UI
  routeId: string; // Rota associada (ex: "route-1")
  nextRooms: string[]; // IDs dos nós para onde o jogador pode ir a seguir
  completed: boolean; // Status de conclusão
}

export interface GameRunState {
  id: string;
  userId?: string;
  currentRouteId: string;
  currentFloor: number;
  currentNodeId: string | null;
  pokeDollars: number;
  party: ActivePokemon[];
  box: ActivePokemon[];
  inventory: string[]; // 🔥 MOCHILA: Guarda os IDs dos itens comprados (ex: ["potion", "choice-band"])
  mapLayout: MapNode[][];
  pokedex: number[];
  shopItems: Item[];
  uiNotification: string | null; // 🔥 Alerta rápido não bloqueante para a interface
  status:
    | "main-menu"
    | "viewing-pokedex"
    | "selecting-starter"
    | "navigating"
    | "in-battle"
    | "shopping"
    | "trading"
    | "game-over"
    | "victory";
}

export interface ActiveMove {
  moveId: string;
  currentPp: number;
}
