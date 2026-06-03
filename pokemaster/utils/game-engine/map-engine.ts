// utils/game-engine/map-engine.ts
import { MapNode, NodeType } from "@/types";
import routesConfig from "@/data/routes/routes-config.json";

/**
 * Retorna um tipo de nó aleatório com base em pesos de probabilidade (excluindo Boss)
 */
const getRandomNodeType = (floor: number): NodeType => {
  // Regra de segurança: o primeiro nó da run é SEMPRE uma moita selvagem para garantir captura
  if (floor === 0) return "wild";
  
  // No meio do mapa (camada 2 ou 3), damos mais hipóteses de aparecer PokéCenter ou Loja
  const rand = Math.random();
  if (rand < 0.45) return "wild";       // 45% chance de Grama Selvagem
  if (rand < 0.75) return "trainer";    // 30% chance de Treinador comum
  if (rand < 0.85) return "rocket";     // 10% chance de Equipa Vilã
  if (rand < 0.92) return "pokecenter"; // 7% chance de PokéCenter
  return "shop";                        // 8% chance de Loja
};

/**
 * 🔥 GERADOR DE MAPA PROCEDURAL (Estilo Slay the Spire)
 * Gera uma matriz de camadas onde os nós se conectam de forma lógica.
 */
export const generateRouteMap = (routeId: string, totalFloors: number = 5): MapNode[][] => {
  const route = routesConfig.routes.find(r => r.id === routeId);
  if (!route) throw new Error(`Rota ${routeId} não configurada.`);

  const map: MapNode[][] = [];

  // 1. Gera as camadas (Floors) e os nós de forma isolada
  for (let floor = 0; floor < totalFloors; floor++) {
    const nodesInFloor: MapNode[] = [];
    // Cada camada terá entre 2 e 3 caminhos alternativos
    const totalNodes = floor === 0 ? 2 : Math.floor(Math.random() * 2) + 2; 

    for (let i = 0; i < totalNodes; i++) {
      const type = getRandomNodeType(floor);
      const labels: Record<NodeType, string> = {
        wild: "Grama Selvagem",
        trainer: "Treinador",
        rocket: "Equipa Rocket",
        pokecenter: "Centro Pokémon",
        shop: "PokéMart",
        trade: "Troca NPC",
        boss: "Líder de Ginásio"
      };

      nodesInFloor.push({
        id: `node-${floor}-${i}`,
        type,
        label: labels[type],
        routeId,
        nextRooms: [],
        completed: false
      });
    }
    map.push(nodesInFloor);
  }

  // 2. Cria as conexões (Arestas/Links) entre as camadas consecutivas
  for (let floor = 0; floor < totalFloors - 1; floor++) {
    const currentLayer = map[floor];
    const nextLayer = map[floor + 1];

    currentLayer.forEach((node, index) => {
      // Garante que cada nó se conecta a pelo menos um nó da próxima camada
      if (nextLayer[index]) {
        node.nextRooms.push(nextLayer[index].id);
      } else {
        node.nextRooms.push(nextLayer[0].id);
      }

      // Adiciona uma hipótese de ramificação extra (caminhos cruzados)
      if (Math.random() > 0.5 && nextLayer[index + 1]) {
        node.nextRooms.push(nextLayer[index + 1].id);
      }
    });
  }

  // 3. Adiciona a camada final do Chefe (Líder de Ginásio)
  const bossNode: MapNode = {
    id: `node-${totalFloors}-boss`,
    type: "boss",
    label: "Líder de Ginásio (Brock)",
    routeId,
    nextRooms: [],
    completed: false
  };
  
  // Todos os nós da última camada normal apontam para o Boss
  map[totalFloors - 1].forEach(node => {
    node.nextRooms.push(bossNode.id);
  });

  map.push([bossNode]);

  return map;
};