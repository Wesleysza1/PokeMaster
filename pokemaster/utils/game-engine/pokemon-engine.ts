import {
  ActivePokemon,
  Move,
  PokemonType,
  BattleState,
  PokemonStats,
  PokemonBaseData,
} from "@/types";
import typeChartData from "@/data/pokemons/type-chart.json";
import pokemonDb from "@/data/pokemons/pokemon-db.json";

// Tipagem para o mapa de efetividade de tipos
const typeChart = typeChartData as Record<string, Record<string, number>>;
const movesDatabase = pokemonDb.moves as Move[];

/**
 * Calcula o valor de um stat específico baseado no nível (Fórmula oficial simplificada).
 * @param base O valor base do stat da espécie.
 * @param level O nível atual do Pokémon.
 * @param isHp Define se o cálculo é para HP, que possui uma constante diferente.
 */
export const calculateStat = (
  base: number,
  level: number,
  isHp: number = 0,
): number => {
  if (isHp) {
    return Math.floor((2 * base * level) / 100) + level + 10;
  }
  return Math.floor((2 * base * level) / 100) + 5;
};

/**
 * Escala todos os stats de um Pokémon (BaseStats) para o nível atual.
 */
export const getStatsForLevel = (
  baseStats: PokemonStats,
  level: number,
): PokemonStats => {
  return {
    hp: calculateStat(baseStats.hp, level, 1),
    attack: calculateStat(baseStats.attack, level),
    defense: calculateStat(baseStats.defense, level),
    spAtk: calculateStat(baseStats.spAtk, level),
    spDef: calculateStat(baseStats.spDef, level),
    speed: calculateStat(baseStats.speed, level),
  };
};

/**
 * Obtém o multiplicador de efetividade entre o tipo do ataque e os tipos do defensor.
 */
export const getEffectiveness = (
  moveType: PokemonType,
  defenderTypes: PokemonType[],
): number => {
  let multiplier = 1;
  for (const defType of defenderTypes) {
    if (typeChart[moveType] && typeChart[moveType][defType] !== undefined) {
      multiplier *= typeChart[moveType][defType];
    }
  }
  return multiplier;
};

/**
 * Executa o cálculo matemático de dano adaptado para ler modificadores de estágio de status
 */
export const calculateMoveDamage = (
  attacker: ActivePokemon,
  defender: ActivePokemon,
  move: Move,
) => {
  if (move.category === "status") {
    return { damage: 0, isCritical: false, effectiveness: 1, stab: 1 };
  }

  let atkStat =
    move.category === "physical" ? attacker.stats.attack : attacker.stats.spAtk;
  let defStat =
    move.category === "physical"
      ? defender.stats.defense
      : defender.stats.spDef;

  // Aplica modificadores de estágio de status se existirem (+20% por estágio positivo, -20% por negativo)
  if (attacker.statStages?.attack) {
    atkStat *= 1 + attacker.statStages.attack * 0.2;
  }
  if (defender.statStages?.defense) {
    defStat *= 1 + defender.statStages.defense * 0.2;
  }

  const isStab = attacker.types.includes(move.type);
  const stab = isStab ? 1.5 : 1.0;
  const effectiveness = getEffectiveness(move.type, defender.types);
  const isCritical = Math.random() < 0.0625;
  const criticalMultiplier = isCritical ? 1.5 : 1.0;
  const randomFactor = Math.random() * (1.0 - 0.85) + 0.85;

  const baseDamage =
    (((2 * attacker.level) / 5 + 2) * move.power * (atkStat / defStat)) / 50 +
    2;
  const totalDamage = Math.floor(
    baseDamage * criticalMultiplier * randomFactor * stab * effectiveness,
  );

  return {
    damage: Math.max(1, totalDamage),
    isCritical,
    effectiveness,
  };
};

/**
 * Processa a lógica de combate em turnos suportando golpes de status e persistência de time completo
 */
export const resolveBattleTurn = (
  currentState: BattleState,
  playerMoveId: string,
): BattleState => {
  const nextState: BattleState = JSON.parse(JSON.stringify(currentState));
  nextState.logs = [];
  nextState.status = "resolving-turn";

  const p = nextState.playerPokemon;
  const e = nextState.enemyPokemon;

  // Inicializa estágios de status se não existirem
  if (!p.statStages) p.statStages = { attack: 0, defense: 0 };
  if (!e.statStages) e.statStages = { attack: 0, defense: 0 };

  const playerMove = movesDatabase.find((m) => m.id === playerMoveId);
  if (!playerMove) return currentState;

  const enemyMoveId =
    e.moves[Math.floor(Math.random() * e.moves.length)].moveId;
  const enemyMove = movesDatabase.find((m) => m.id === enemyMoveId)!;

  const playerGoesFirst =
    p.stats.speed > e.stats.speed ||
    (p.stats.speed === e.stats.speed && Math.random() < 0.5);

  const firstAttacker = playerGoesFirst ? p : e;
  const firstMove = playerGoesFirst ? playerMove : enemyMove;
  const secondAttacker = playerGoesFirst ? e : p;
  const secondMove = playerGoesFirst ? enemyMove : playerMove;

  const executeAttack = (
    attacker: ActivePokemon,
    defender: ActivePokemon,
    move: Move,
  ): boolean => {
    if (move.category === "status") {
      // 🔥 LÓGICA DE STATUS: Golpes como Growl reduzem o ataque do oponente, Tail Whip reduz defesa
      if (move.id === "growl" || move.id === "screech") {
        if (!defender.statStages)
          defender.statStages = { attack: 0, defense: 0 };
        defender.statStages.attack = Math.max(
          -6,
          defender.statStages.attack - 1,
        );
        nextState.logs.push({
          attackerName: attacker.name,
          moveName: move.name,
          damage: 0,
          effectivenessMessage: null,
        });
        nextState.logs.push({
          attackerName: "Sistema",
          moveName: `O ATAQUE de ${defender.name.toUpperCase()} diminuiu!`,
          damage: 0,
        });
      } else {
        if (!defender.statStages)
          defender.statStages = { attack: 0, defense: 0 };
        defender.statStages.defense = Math.max(
          -6,
          defender.statStages.defense - 1,
        );
        nextState.logs.push({
          attackerName: attacker.name,
          moveName: move.name,
          damage: 0,
          effectivenessMessage: null,
        });
        nextState.logs.push({
          attackerName: "Sistema",
          modId: "status",
          moveName: `A DEFESA de ${defender.name.toUpperCase()} diminuiu!`,
          damage: 0,
        });
      }
      return false;
    }

    const res = calculateMoveDamage(attacker, defender, move);
    defender.currentHp = Math.max(0, defender.currentHp - res.damage);

    let effMsg: "super-effective" | "not-very-effective" | "immune" | null =
      null;
    if (res.effectiveness > 1) effMsg = "super-effective";
    else if (res.effectiveness > 0 && res.effectiveness < 1)
      effMsg = "not-very-effective";
    else if (res.effectiveness === 0) effMsg = "immune";

    nextState.logs.push({
      attackerName: attacker.name,
      moveName: move.name,
      damage: res.damage,
      isCritical: res.isCritical,
      effectivenessMessage: effMsg,
    });

    return defender.currentHp <= 0;
  };

  // Turno 1
  const isSecondFainted = executeAttack(
    firstAttacker,
    secondAttacker,
    firstMove,
  );

  // Turno 2 (Apenas se o alvo sobreviveu)
  if (!isSecondFainted) {
    executeAttack(secondAttacker, firstAttacker, secondMove);
  }

  // Validação de Vencedor do Turno
  if (p.currentHp <= 0) {
    nextState.status = "enemy-victory";
  } else if (e.currentHp <= 0) {
    nextState.status = "player-victory";
  } else {
    nextState.status = "waiting-player-input";
  }

  return nextState;
};

/**
 * Retorna a experiência necessária para o próximo nível (Curva linear limpa para MVP)
 */
export const getXpForNextLevel = (currentLevel: number): number => {
  return currentLevel * 10; // Nível 5 precisa de 50xp, Nível 6 precisa de 60xp...
};

/**
 * Aplica o ganho de XP, gerencia o level up e aprende novos golpes
 */
export const gainExperience = (
  pokemon: ActivePokemon,
  xpGained: number,
): { pokemon: ActivePokemon; leveledUp: boolean; chatLog: string[] } => {
  let upgradedPokemon = { ...pokemon };
  let leveledUp = false;
  let chatLog: string[] = [];

  upgradedPokemon.currentXp += xpGained;
  let nextLevelXp = getXpForNextLevel(upgradedPokemon.level);

  if (upgradedPokemon.currentXp >= nextLevelXp && upgradedPokemon.level < 100) {
    upgradedPokemon.level += 1;
    upgradedPokemon.currentXp = 0; // Reseta para o próximo nível
    leveledUp = true;

    // Incremento real e visível de atributos na tela
    upgradedPokemon.stats.hp += 8;
    upgradedPokemon.stats.attack += 4;
    upgradedPokemon.stats.defense += 4;
    upgradedPokemon.stats.speed += 4;
    upgradedPokemon.currentHp = upgradedPokemon.stats.hp; // Cura ao subir de nível!

    // 🔥 SISTEMA DE NOVOS GOLPES: Procura se a espécie aprende algo neste nível
    const pokemonDatabase = pokemonDb.pokemon;
    const baseSpecies = pokemonDatabase.find(
      (p) => p.id === upgradedPokemon.baseId,
    );

    if (baseSpecies) {
      const newMovesAvailable = baseSpecies.learnset.filter(
        (m) => m.level === upgradedPokemon.level,
      );

      newMovesAvailable.forEach((newMove) => {
        // Verifica se o Pokémon já não tem esse golpe equipado
        const alreadyHasMove = upgradedPokemon.moves.some(
          (m) => m.moveId === newMove.moveId,
        );
        if (!alreadyHasMove) {
          if (upgradedPokemon.moves.length < 4) {
            upgradedPokemon.moves.push({
              moveId: newMove.moveId,
              currentPp: 20,
            });
            chatLog.push(
              `${upgradedPokemon.name.toUpperCase()} aprendeu ${newMove.moveId.toUpperCase()}!`,
            );
          } else {
            // Se já tem 4 golpes, substitui o primeiro automaticamente para o MVP
            const oldMove = upgradedPokemon.moves.shift();
            upgradedPokemon.moves.push({
              moveId: newMove.moveId,
              currentPp: 20,
            });
            chatLog.push(
              `${upgradedPokemon.name.toUpperCase()} esqueceu ${oldMove?.moveId.toUpperCase()} e aprendeu ${newMove.moveId.toUpperCase()}!`,
            );
          }
        }
      });
    }
  }

  return { pokemon: upgradedPokemon, leveledUp, chatLog };
};

// utils/game-engine/pokemon-engine.ts

/**
 * 🔥 CÁLCULO DE XP DINÂMICO
 * Calcula a recompensa com base no nível do oponente e se foi capturado ou derrotado.
 */
export const calculateXpReward = (
  enemyLevel: number,
  battleType: "wild" | "trainer" | "rocket" | "boss",
  wasCaptured: boolean,
): number => {
  // Base de XP escala com o nível do oponente
  let baseReward = enemyLevel * 12;

  // Modificadores baseados no tipo de desafio
  if (battleType === "trainer") baseReward *= 1.3;
  if (battleType === "rocket") baseReward *= 1.5;
  if (battleType === "boss") baseReward *= 2.0;

  // Penalidade leve se capturou (já que ganhou o monstro, o XP é ligeiramente menor)
  if (wasCaptured) {
    baseReward *= 0.8;
  }

  return Math.floor(baseReward);
};
