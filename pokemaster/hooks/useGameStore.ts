// hooks/useGameStore.ts
import { create } from "zustand";
import { GameRunState, ActivePokemon, BattleState, MapNode } from "@/types";
import { generateRouteMap } from "@/utils/game-engine/map-engine";
import {
  resolveBattleTurn,
  gainExperience,
  calculateXpReward,
  getStatsForLevel,
} from "@/utils/game-engine/pokemon-engine";
import pokemonDb from "@/data/pokemons/pokemon-db.json";
import routesConfig from "@/data/routes/routes-config.json";

interface GameStore extends GameRunState {
  battleState: BattleState | null;
  changeStatus: (status: GameRunState["status"]) => void;
  initializeGame: (starterId: number) => void;
  selectNode: (node: MapNode) => void;
  executePlayerMove: (moveId: string) => void;
  exitEvent: () => void;
  capturePokemon: () => void;
  makeLeader: (index: number) => void;
  buyItem: (itemId: string, price: number) => void;
  useBagItem: (itemId: string, itemIndex: number) => void;
  exitShop: () => void;
  triggerNotification: (msg: string) => void;
  abandonRun: () => void;
}

const pokemonDatabase = pokemonDb.pokemon;

export const useGameStore = create<GameStore>((set, get) => ({
  id: "local-run",
  currentRouteId: "route-1",
  currentFloor: 0,
  currentNodeId: null,
  pokeDollars: 100,
  party: [],
  box: [],
  inventory: ["potion"],
  mapLayout: [],
  status: "main-menu",
  battleState: null,
  pokedex: [1, 4, 7],
  uiNotification: null,
  shopItems: [
    {
      id: "potion",
      name: "Potion",
      price: 20,
      effect: "Cura 20 HP",
      category: "consumable",
    },
    {
      id: "super-potion",
      name: "Super Potion",
      price: 50,
      effect: "Cura 50 HP",
      category: "consumable",
    },
    {
      id: "choice-band",
      name: "Choice Band",
      price: 80,
      effect: "Boost definitivo de Atk (+10)",
      category: "holdable",
    },
  ],

  changeStatus: (status) => set({ status }),

  triggerNotification: (msg: string) => {
    set({ uiNotification: msg });
    setTimeout(() => {
      if (get().uiNotification === msg) set({ uiNotification: null });
    }, 2500);
  },

  initializeGame: (starterId: number) => {
    const baseData = pokemonDatabase.find((p) => p.id === starterId);
    if (!baseData) return;

    // Calcula os atributos canônicos exatos para o nível 5, sem HP inflado inflacionário
    const computedStats = getStatsForLevel(baseData.baseStats, 5);

    const starterPokemon: ActivePokemon = {
      id: `starter-${Date.now()}`,
      baseId: baseData.id,
      name: baseData.name,
      level: 5,
      currentXp: 0,
      currentHp: computedStats.hp,
      types: baseData.types,
      spriteUrl: baseData.spriteUrl,
      stats: computedStats,
      moves: baseData.learnset.map((m) => ({
        moveId: m.moveId,
        currentPp: 20,
      })),
    };

    set({
      party: [starterPokemon],
      mapLayout: generateRouteMap("route-1", 5),
      status: "navigating",
      currentFloor: 0,
      currentNodeId: null,
      pokeDollars: 60,
      inventory: ["potion"],
    });
  },

  selectNode: (node: MapNode) => {
    set({ currentNodeId: node.id });

    if (
      node.type === "wild" ||
      node.type === "trainer" ||
      node.type === "rocket" ||
      node.type === "boss"
    ) {
      if (get().party[0]?.currentHp <= 0) {
        get().triggerNotification(
          "❌ Seu líder está desmaiado! Escolha outro Pokémon no menu antes de lutar.",
        );
        return;
      }

      const currentRouteData = routesConfig.routes.find(
        (r) => r.id === get().currentRouteId,
      );
      const possibleEncounters = currentRouteData?.encounters || [
        { pokemonId: 16 },
      ];
      const randomSelected =
        possibleEncounters[
          Math.floor(Math.random() * possibleEncounters.length)
        ];
      const enemyBase =
        pokemonDatabase.find((p) => p.id === randomSelected.pokemonId) ||
        pokemonDatabase[15];

      const enemyLevel =
        node.type === "boss" ? 12 : Math.floor(Math.random() * 3) + 3;
      // Escala os atributos do oponente baseado no nível sorteado para o nó
      const enemyComputedStats = getStatsForLevel(
        enemyBase.baseStats,
        enemyLevel,
      );

      const enemyPokemon: ActivePokemon = {
        id: `enemy-${Date.now()}`,
        baseId: enemyBase.id,
        name: enemyBase.name,
        level: enemyLevel,
        currentXp: 0,
        currentHp: enemyComputedStats.hp,
        types: enemyBase.types,
        spriteUrl: enemyBase.spriteUrl,
        stats: enemyComputedStats,
        moves: enemyBase.learnset.map((m) => ({
          moveId: m.moveId,
          currentPp: 20,
        })),
      };

      const initialBattle: BattleState = {
        id: `battle-${Date.now()}`,
        playerPokemon: get().party[0],
        enemyPokemon,
        status: "waiting-player-input",
        battleType: node.type,
        logs: [
          {
            attackerName: "Encontro",
            moveName: `Batalha contra ${enemyBase.name.toUpperCase()} iniciada!`,
            damage: 0,
            effectivenessMessage: null,
          },
        ],
      };

      set({ status: "in-battle", battleState: initialBattle });
    } else if (node.type === "pokecenter") {
      const healedParty = get().party.map((p) => ({
        ...p,
        currentHp: p.stats.hp,
      }));
      get().triggerNotification(
        "🏥 Time Curado! Avançando para o próximo andar da rota.",
      );
      set((state) => ({
        party: healedParty,
        currentFloor: state.currentFloor + 1,
      }));
    } else if (node.type === "shop") {
      set({ status: "shopping" });
    }
  },

  executePlayerMove: (moveId: string) => {
    const currentBattle = get().battleState;
    if (!currentBattle) return;

    // Sincroniza a referência do lutador com os status e modificadores reais do time principal
    currentBattle.playerPokemon = get().party[0];

    const nextBattle = resolveBattleTurn(currentBattle, moveId);
    const updatedParty = [...get().party];
    updatedParty[0].currentHp = nextBattle.playerPokemon.currentHp;

    let updatedPokedex = get().pokedex;
    if (nextBattle.status === "player-victory") {
      const enemyId = nextBattle.enemyPokemon.baseId;
      if (!updatedPokedex.includes(enemyId)) {
        updatedPokedex = [...updatedPokedex, enemyId];
      }
    }

    set({
      battleState: nextBattle,
      party: updatedParty,
      pokedex: updatedPokedex,
    });
  },

  capturePokemon: () => {
    const battle = get().battleState;
    if (!battle || battle.status !== "player-victory") return;

    const target = battle.enemyPokemon;
    target.currentHp = target.stats.hp;
    target.id = `captured-${Date.now()}`;

    let currentParty = [...get().party];
    const currentBox = [...get().box];

    // Calcula recompensa dinâmica de XP pela captura usando o nível do inimigo
    const xpGained = calculateXpReward(target.level, battle.battleType, true);
    let notificationMessages: string[] = [];

    // Distribui XP com Exp Share passivo global no momento da captura
    currentParty = currentParty.map((pokemon, index) => {
      const xpForThisPokemon =
        index === 0 ? xpGained : Math.floor(xpGained / 2);
      const res = gainExperience(pokemon, xpForThisPokemon);
      if (res.leveledUp) {
        notificationMessages.push(
          `🆙 ${pokemon.name.toUpperCase()} foi para o Lv.${res.pokemon.level}!`,
        );
      }
      return res.pokemon;
    });

    if (currentParty.length < 6) {
      currentParty.push(target);
      get().triggerNotification(
        `🔴 ${target.name.toUpperCase()} capturado! +${xpGained} XP global. ${notificationMessages.join(" ")}`,
      );
    } else {
      currentBox.push(target);
      get().triggerNotification(
        `📦 Time cheio! ${target.name.toUpperCase()} enviado para a BOX. +${xpGained} XP global.`,
      );
    }

    set((state) => ({
      party: currentParty,
      box: currentBox,
      currentFloor: state.currentFloor + 1,
      status: "navigating",
      battleState: null,
    }));
  },

  makeLeader: (index: number) => {
    const currentParty = [...get().party];
    if (index <= 0 || index >= currentParty.length) return;

    const [selected] = currentParty.splice(index, 1);
    currentParty.unshift(selected);

    set({ party: currentParty });
    get().triggerNotification(
      `🔄 ${selected.name.toUpperCase()} assumiu a liderança do time.`,
    );
  },

  buyItem: (itemId: string, price: number) => {
    const currentDollars = get().pokeDollars;
    if (currentDollars < price) {
      get().triggerNotification("❌ PokéDollars insuficientes!");
      return;
    }

    const updatedInventory = [...get().inventory, itemId];

    set({
      pokeDollars: currentDollars - price,
      inventory: updatedInventory,
    });
    get().triggerNotification(
      `🛍️ Adicionado à Mochila: ${itemId.toUpperCase()}`,
    );
  },

  useBagItem: (itemId: string, itemIndex: number) => {
    const updatedParty = [...get().party];
    const leader = updatedParty[0];
    if (!leader) return;

    if (leader.currentHp <= 0 && itemId.includes("potion")) {
      get().triggerNotification(
        "❌ Não é possível usar poção em Pokémon desmaiado!",
      );
      return;
    }

    if (itemId === "potion") {
      leader.currentHp = Math.min(leader.stats.hp, leader.currentHp + 20);
    } else if (itemId === "super-potion") {
      leader.currentHp = Math.min(leader.stats.hp, leader.currentHp + 50);
    } else if (itemId === "choice-band") {
      leader.stats.attack += 10;
    }

    const updatedInventory = [...get().inventory];
    updatedInventory.splice(itemIndex, 1);

    set({ party: updatedParty, inventory: updatedInventory });
    get().triggerNotification(
      `✨ Usou ${itemId.toUpperCase()} em ${leader.name.toUpperCase()}!`,
    );
  },

  exitShop: () => {
    set((state) => ({
      status: "navigating",
      currentFloor: state.currentFloor + 1,
    }));
    get().triggerNotification("🏪 Saindo do PokéMart. Avançando na rota!");
  },

  exitEvent: () => {
    const battle = get().battleState;
    if (!battle) return;

    let nextStatus = "navigating";
    let floor = get().currentFloor;
    let currentDollars = get().pokeDollars;

    // Converte para deep clone estruturado para forçar re-renderização imutável profunda
    let updatedParty: ActivePokemon[] = JSON.parse(JSON.stringify(get().party));

    if (battle.status === "player-victory") {
      floor += 1;

      // Coleta o XP proporcional dinâmico baseado no oponente encarado
      const xpGained = calculateXpReward(
        battle.enemyPokemon.level,
        battle.battleType,
        false,
      );
      const moneyGained =
        battle.battleType === "wild"
          ? 15
          : battle.battleType === "trainer"
            ? 40
            : 60;
      currentDollars += moneyGained;

      let notificationMessages: string[] = [];

      // Loop Exp Share: Distribui o XP escalado por herança de índice
      updatedParty = updatedParty.map((pokemon, index) => {
        const xpForThisPokemon =
          index === 0 ? xpGained : Math.floor(xpGained / 2);
        const res = gainExperience(pokemon, xpForThisPokemon);

        if (res.leveledUp) {
          notificationMessages.push(
            `🆙 ${pokemon.name.toUpperCase()} foi para o Lv.${res.pokemon.level}!`,
          );
        }
        if (res.chatLog && res.chatLog.length > 0) {
          notificationMessages.push(...res.chatLog);
        }
        return res.pokemon;
      });

      if (notificationMessages.length > 0) {
        get().triggerNotification(
          `⚔️ Vitória! +${xpGained} XP | +$${moneyGained} PokéDollars. ${notificationMessages.join(" ")}`,
        );
      } else {
        get().triggerNotification(
          `🎉 Vitória! +${xpGained} XP | +$${moneyGained} PokéDollars.`,
        );
      }

      set({
        status: "navigating",
        currentFloor: floor,
        pokeDollars: currentDollars,
        party: updatedParty,
        battleState: null,
      });
    } else if (battle.status === "enemy-victory") {
      const anyPokemonAlive = updatedParty.some((p) => p.currentHp > 0);

      if (anyPokemonAlive) {
        get().triggerNotification(
          "💀 Seu líder desmaiou! Substitua-o na barra lateral esquerda para continuar.",
        );
        set({ status: "navigating", party: updatedParty, battleState: null });
      } else {
        set({ status: "game-over", battleState: null });
      }
    }
  },

  abandonRun: () => {
    if (confirm("Tem certeza que deseja encerrar a Run atual?")) {
      set({
        status: "main-menu",
        party: [],
        mapLayout: [],
        currentFloor: 0,
        currentNodeId: null,
        battleState: null,
        inventory: [],
      });
    }
  },
}));
