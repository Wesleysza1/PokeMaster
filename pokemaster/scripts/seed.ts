// scripts/seed.ts
import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// --- INTERFACES LOCAIS COPIADAS DO TYPES.TS PARA EVITAR ERROS DE RESOLUÇÃO NO TS-NODE ---
type PokemonType =
  | "normal" | "fire" | "water" | "grass" | "electric" | "ice"
  | "fighting" | "poison" | "ground" | "flying" | "psychic"
  | "bug" | "rock" | "ghost" | "dragon" | "steel" | "dark";

interface Move {
  id: string;
  name: string;
  type: PokemonType;
  power: number;
  accuracy: number;
  ppMax: number;
  category: "physical" | "special" | "status";
}

interface PokemonStats {
  hp: number;
  attack: number;
  defense: number;
  spAtk: number;
  spDef: number;
  speed: number;
}

interface PokemonBaseData {
  id: number;
  name: string;
  types: PokemonType[];
  baseStats: PokemonStats;
  spriteUrl: string;
  evolvesTo?: number;
  evolutionLevel?: number;
  learnset: {
    level: number;
    moveId: string;
  }[];
}
// --- FIM DAS INTERFACES ---

// 🔥 CORREÇÃO PARA ES MODULES: Reconstrói o __dirname usando import.meta.url
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TOTAL_POKEMON = 151; // Mantendo os 151 originais da Gen 1
const OUTPUT_DIR = path.join(__dirname, '../data');
const POKEMON_FILE = path.join(OUTPUT_DIR, 'pokemon-db.json');

const mapCategory = (damageClass: string): "physical" | "special" | "status" => {
  if (damageClass === "physical" || damageClass === "special") return damageClass;
  return "status";
};

async function fetchPokemonData() {
  console.log(`\n🚀 Iniciando colheita de dados dos ${TOTAL_POKEMON} Pokémons da Gen 1...`);
  
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const pokemonList: PokemonBaseData[] = [];
  const movesCache: Record<string, Move> = {};

  for (let id = 1; id <= TOTAL_POKEMON; id++) {
    try {
      const { data: p } = await axios.get(`https://pokeapi.co/api/v2/pokemon/${id}`);
      
      console.log(`📦 Processando: #${p.id} - ${p.name.toUpperCase()}`);

      const baseStats = {
        hp: p.stats[0].base_stat,
        attack: p.stats[1].base_stat,
        defense: p.stats[2].base_stat,
        spAtk: p.stats[3].base_stat,
        spDef: p.stats[4].base_stat,
        speed: p.stats[5].base_stat,
      };

      const types = p.types.map((t: any) => t.type.name as PokemonType);

      // Link oficial estável do repositório de GIFs animados do Pokémon Showdown mantido na PokéAPI
      const spriteUrl = p.sprites.versions?.['generation-v']?.['black-white']?.animated?.front_default 
        || p.sprites.front_default;

      const learnset: { level: number; moveId: string }[] = [];
      const movesSorted = p.moves
        .filter((m: any) => m.version_group_details[0].move_learn_method.name === 'level-up')
        .map((m: any) => ({
          level: m.version_group_details[0].level_learned_at,
          moveId: m.move.name,
          url: m.move.url
        }))
        .sort((a: any, b: any) => a.level - b.level);

      // Filtra e pega até 4 golpes que ele aprende nos levels iniciais para o MVP
      const topMoves = movesSorted.slice(0, 4);

      for (const m of topMoves) {
        learnset.push({ level: m.level, moveId: m.moveId });

        if (!movesCache[m.moveId]) {
          try {
            const { data: moveData } = await axios.get(m.url);
            movesCache[m.moveId] = {
              id: m.moveId,
              name: moveData.names.find((n: any) => n.language.name === 'en')?.name || m.moveId,
              type: moveData.type.name as PokemonType,
              power: moveData.power || 40,
              accuracy: moveData.accuracy || 100,
              ppMax: moveData.pp || 35,
              category: mapCategory(moveData.damage_class.name)
            };
          } catch (e) {
            movesCache[m.moveId] = { 
              id: m.moveId, 
              name: m.moveId, 
              type: types[0], 
              power: 40, 
              accuracy: 100, 
              ppMax: 20, 
              category: "physical" 
            };
          }
        }
      }

      const pokemonData: PokemonBaseData = {
        id: p.id,
        name: p.name,
        types,
        baseStats,
        spriteUrl,
        learnset
      };

      pokemonList.push(pokemonData);
    } catch (error) {
      console.error(`❌ Erro ao processar o Pokémon ID ${id}:`, error);
    }
  }

  const finalPayload = {
    pokemon: pokemonList,
    moves: Object.values(movesCache)
  };

  fs.writeFileSync(POKEMON_FILE, JSON.stringify(finalPayload, null, 2));
  console.log(`\n🎉 Sucesso! Banco de dados local gerado em: ${POKEMON_FILE}`);
}

fetchPokemonData();