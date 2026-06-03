// app/page.tsx
"use client";

import { useGameStore } from "@/hooks/useGameStore";
import pokemonDb from "@/data/pokemons/pokemon-db.json";

export default function Home() {
  const {
    status,
    party,
    mapLayout,
    currentFloor,
    battleState,
    pokedex,
    pokeDollars,
    shopItems,
    inventory,
    uiNotification,
    changeStatus,
    initializeGame,
    selectNode,
    executePlayerMove,
    exitEvent,
    capturePokemon,
    buyItem,
    useBagItem,
    abandonRun,
  } = useGameStore();

  return (
    <div className="mx-auto h-full max-w-md md:max-w-4xl bg-slate-900 shadow-2xl relative overflow-hidden">
      {/* 🔥 COMPONENTE DE ALERTA RÁPIDO NÃO BLOQUEANTE */}
      {uiNotification && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-900/95 border-2 border-yellow-500 text-slate-100 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide shadow-2xl z-50 text-center animate-bounce min-w-[280px]">
          {uiNotification}
        </div>
      )}

      {/* Renderizador de Telas Dinâmico */}
      {(() => {
        // --- TELA 0: MENU PRINCIPAL ---
        // --- TELA 0: MENU PRINCIPAL (CORRIGIDA PARA DESKTOP) ---
        if (status === "main-menu") {
          return (
            <div className="w-full h-full flex items-center justify-center bg-slate-950">
              <div className="p-6 flex flex-col w-full max-w-md text-center bg-slate-900/40 rounded-2xl border border-slate-800/50 shadow-2xl">
                <div className="mb-8">
                  <div className="w-20 h-20 bg-red-600 rounded-full border-4 border-slate-950 flex items-center justify-center relative shadow-xl mx-auto mb-4 animate-pulse">
                    <div className="w-full h-1 bg-slate-950 absolute top-1/2 -translate-y-1/2" />
                    <div className="w-6 h-6 bg-white border-4 border-slate-950 rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10" />
                  </div>
                  <h1 className="text-4xl font-black text-yellow-400 tracking-wider">
                    POKEMASTER
                  </h1>
                  <p className="text-[10px] text-slate-400 tracking-widest font-mono">
                    ROGUELIKE ENGINE V1.2
                  </p>
                </div>
                <div className="w-full space-y-3 mx-auto max-w-[240px]">
                  <button
                    onClick={() => changeStatus("selecting-starter")}
                    className="w-full bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-black p-4 rounded-xl shadow-lg transition text-sm uppercase"
                  >
                    Jogar Nova Run
                  </button>
                  <button
                    onClick={() => changeStatus("viewing-pokedex")}
                    className="w-full bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold p-3 rounded-xl text-xs"
                  >
                    Ver Pokédex ({pokedex.length}/151)
                  </button>
                </div>
              </div>
            </div>
          );
        }

        // --- TELA 0.5: TELA DE POKÉDEX ---
        if (status === "viewing-pokedex") {
          return (
            <div className="p-4 flex flex-col h-full bg-slate-950">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-yellow-400">
                  Pokédex Global
                </h2>
                <button
                  onClick={() => changeStatus("main-menu")}
                  className="bg-slate-800 text-xs px-3 py-1 rounded-lg"
                >
                  Voltar
                </button>
              </div>
              <div className="flex-1 overflow-y-auto grid grid-cols-3 gap-2 pr-1">
                {pokemonDb.pokemon.map((p) => {
                  const discovered = pokedex.includes(p.id);
                  return (
                    <div
                      key={p.id}
                      className={`p-2 rounded-xl border flex flex-col items-center justify-center text-center h-24 ${discovered ? "bg-slate-900 border-slate-800" : "bg-slate-950 border-slate-900 opacity-30"}`}
                    >
                      {discovered ? (
                        <>
                          <img
                            src={p.spriteUrl}
                            alt={p.name}
                            className="w-10 h-10 object-contain pixelated"
                          />
                          <span className="text-[10px] font-bold mt-1 text-slate-300 capitalize">
                            {p.name}
                          </span>
                        </>
                      ) : (
                        <span className="text-lg text-slate-800">❓</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        }

        // --- TELA 1: SELEÇÃO DE INICIAL ---
        if (status === "selecting-starter") {
          return (
            <div className="p-6 flex flex-col h-full justify-center items-center text-center bg-slate-950">
              <h1 className="text-2xl font-black text-yellow-400 mb-6">
                Escolha seu Inicial
              </h1>
              <div className="grid grid-cols-3 gap-3 w-full">
                {[1, 4, 7].map((id) => {
                  const staticData = pokemonDb.pokemon.find((p) => p.id === id);
                  return (
                    <button
                      key={id}
                      onClick={() => initializeGame(id)}
                      className="border-2 border-slate-800 p-3 bg-slate-900 rounded-xl flex flex-col items-center shadow-lg active:scale-95 transition"
                    >
                      <img
                        src={staticData?.spriteUrl}
                        alt="starter"
                        className="w-14 h-14 object-contain pixelated"
                      />
                      <span className="text-xs font-black mt-2 capitalize">
                        {staticData?.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        }

        // --- TELA 2: OVERWORLD COMPLETO (3 COLUNAS COM MOCHILA INTEGRADA) ---
        if (status === "navigating") {
          return (
            <div className="w-full h-full flex flex-col md:flex-row bg-slate-950 text-slate-100 font-sans overflow-hidden">
              {/* COLUNA ESQUERDA: LISTAGEM DO GRUPO COMPLETO (Largura Consertada) */}
              <div className="w-full md:w-64 bg-slate-900 border-b md:border-b-0 md:border-r border-slate-800 p-4 flex flex-col justify-between shrink-0">
                <div>
                  <h2 className="text-xs font-black text-slate-400 tracking-wider uppercase mb-3">
                    📋 Seu Grupo ({party.length}/6)
                  </h2>
                  <div className="space-y-2 max-h-[160px] md:max-h-none overflow-y-auto pr-1">
                    {party.map((poke, index) => (
                      <div
                        key={poke.id}
                        className={`p-2 rounded-xl border flex items-center justify-between transition ${
                          index === 0
                            ? "bg-emerald-950/40 border-emerald-500/60"
                            : "bg-slate-950 border-slate-800/80"
                        } ${poke.currentHp <= 0 ? "opacity-40 border-red-900 bg-red-950/10" : ""}`}
                      >
                        <div className="flex items-center gap-1.5">
                          <img
                            src={poke.spriteUrl}
                            alt="avatar"
                            className="w-8 h-8 object-contain pixelated"
                          />
                          <div>
                            <p className="text-[11px] font-bold capitalize text-slate-200">
                              {poke.name}
                            </p>
                            <p className="text-[9px] text-slate-400 font-mono">
                              Lv.{poke.level} • HP: {poke.currentHp}/
                              {poke.stats.hp}
                            </p>
                          </div>
                        </div>
                        {index > 0 && poke.currentHp > 0 && (
                          <button
                            onClick={() =>
                              useGameStore.getState().makeLeader(index)
                            }
                            className="bg-slate-800 hover:bg-yellow-500 hover:text-slate-950 text-[9px] font-bold px-2 py-1 rounded transition uppercase"
                          >
                            Trocar
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-4 pt-2 border-t border-slate-800/60 hidden md:block">
                  <button
                    onClick={abandonRun}
                    className="w-full bg-red-950 text-red-400 text-[10px] font-bold py-2 rounded-lg border border-red-800/60"
                  >
                    Abandonar Partida
                  </button>
                </div>
              </div>

              {/* ================= COLUNA CENTRAL: ARVORE VERTICAL (SEM SCROLL) ================= */}
              <div className="flex-1 bg-gradient-to-b from-emerald-950/10 via-slate-950 to-slate-950 p-4 flex flex-col justify-between relative overflow-hidden h-full">
                {/* HUD Superior da Rota */}
                <div className="text-center bg-slate-900/80 border border-slate-800 p-2 rounded-xl flex justify-between items-center mb-2 shadow-lg max-w-xl mx-auto w-full shrink-0">
                  <span className="text-xs font-black text-yellow-400 font-mono">
                    🗺️ ROTA 01
                  </span>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">
                    Andar Atual: {currentFloor}
                  </span>
                </div>

                {/* 🔥 Árvore Dinâmica Equidistante: Preenche exatamente a altura do monitor sem vazar */}
                <div className="flex-1 flex flex-col-reverse justify-between py-2 max-w-xl mx-auto w-full h-full max-h-[calc(100vh-100px)] overflow-hidden">
                  {mapLayout.map((floorNodes, fIndex) => {
                    const isCurrentFloor = fIndex === currentFloor;
                    const isPastFloor = fIndex < currentFloor;

                    return (
                      <div
                        key={fIndex}
                        className={`flex justify-center gap-6 relative transition-all duration-300 flex-1 items-center ${
                          isCurrentFloor
                            ? "scale-105 opacity-100"
                            : isPastFloor
                              ? "opacity-30 grayscale pointer-events-none"
                              : "opacity-60"
                        }`}
                      >
                        {floorNodes.map((node) => (
                          <button
                            key={node.id}
                            disabled={!isCurrentFloor}
                            onClick={() => selectNode(node)}
                            className={`p-2 rounded-xl flex flex-col items-center justify-center min-w-[110px] w-28 h-16 transition relative shadow-md shrink-0 ${
                              isCurrentFloor
                                ? "bg-slate-900 border-2 border-yellow-500 hover:bg-slate-800"
                                : "bg-slate-950/60 border border-slate-800"
                            }`}
                          >
                            {isPastFloor && (
                              <div className="absolute inset-0 bg-slate-950/40 rounded-xl flex items-center justify-center font-bold text-emerald-500 text-xs">
                                ✓
                              </div>
                            )}
                            <span className="text-xl mb-0.5">
                              {node.type === "wild"
                                ? "🌿"
                                : node.type === "trainer"
                                  ? "🤠"
                                  : node.type === "rocket"
                                    ? "🚀"
                                    : node.type === "pokecenter"
                                      ? "🏥"
                                      : "🏪"}
                            </span>
                            <span className="text-[8px] font-mono font-bold text-slate-300 uppercase text-center truncate w-full px-1">
                              {node.label}
                            </span>
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* COLUNA DIREITA: MOCHILA (Largura Consertada) */}
              <div className="w-full md:w-64 bg-slate-900 border-t md:border-t-0 md:border-l border-slate-800 p-4 flex flex-col justify-between text-xs shrink-0">
                <div className="space-y-4">
                  <div>
                    <h2 className="text-xs font-black text-slate-400 tracking-wider uppercase mb-1">
                      💰 Seus Recursos
                    </h2>
                    <p className="text-amber-400 font-mono font-bold text-sm bg-slate-950 p-2 rounded-lg border border-slate-800">
                      Saldo: ${pokeDollars}
                    </p>
                  </div>
                  <div>
                    <h2 className="text-xs font-black text-slate-400 tracking-wider uppercase mb-2">
                      🎒 Itens na Mochila ({inventory.length})
                    </h2>
                    <div className="space-y-1.5 max-h-[140px] overflow-y-auto pr-1">
                      {inventory.length === 0 ? (
                        <p className="text-[10px] text-slate-500 font-mono italic">
                          Sua mochila está vazia.
                        </p>
                      ) : (
                        inventory.map((itemId, idx) => {
                          const itemMeta = shopItems.find(
                            (i) => i.id === itemId,
                          );
                          return (
                            <div
                              key={idx}
                              className="bg-slate-950 p-2 rounded-lg border border-slate-800/80 flex justify-between items-center text-[10px]"
                            >
                              <div>
                                <p className="font-bold text-slate-300">
                                  {itemMeta?.name}
                                </p>
                                <p className="text-[8px] text-slate-500">
                                  {itemMeta?.effect}
                                </p>
                              </div>
                              <button
                                onClick={() => useBagItem(itemId, idx)}
                                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-2 py-1 rounded text-[8px] uppercase"
                              >
                                Usar
                              </button>
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        }

        // --- TELA 3: COMBATE EM TURNOS (COM SUPORTE A GOLPES DE STATUS) ---
        if (status === "in-battle" && battleState) {
          const {
            playerPokemon,
            enemyPokemon,
            status: battleStatus,
            logs,
            battleType,
          } = battleState;
          return (
            <div className="h-full flex flex-col justify-between p-4 bg-slate-950">
              <div className="flex flex-col items-end py-1">
                <div className="bg-slate-900 p-2 rounded-xl border border-slate-800 w-2/3 shadow-md">
                  <div className="flex justify-between items-center mb-1">
                    <h3 className="font-bold text-xs text-red-400 capitalize">
                      {enemyPokemon.name}{" "}
                      <span className="text-slate-500 font-mono text-[9px]">
                        Lv.{enemyPokemon.level}
                      </span>
                    </h3>
                    <span className="text-[8px] uppercase font-bold bg-slate-800 px-1 rounded text-slate-400">
                      {battleType}
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 transition-all duration-300"
                      style={{
                        width: `${(enemyPokemon.currentHp / enemyPokemon.stats.hp) * 100}%`,
                      }}
                    />
                  </div>
                </div>
                <img
                  src={enemyPokemon.spriteUrl}
                  alt="enemy"
                  className="w-16 h-16 object-contain pixelated mr-8 mt-2"
                />
              </div>

              <div className="flex-1 flex flex-col bg-slate-900 rounded-xl p-3 border border-slate-800 overflow-y-auto max-h-[130px] my-2 font-mono text-[10px]">
                {logs.map((log, idx) => (
                  <div
                    key={idx}
                    className="text-slate-300 border-b border-slate-800/40 pb-0.5"
                  >
                    {log.damage > 0 ? (
                      <p>
                        ⚔️ {log.attackerName.toUpperCase()} usou {log.moveName}{" "}
                        ({log.damage} dmg)
                      </p>
                    ) : (
                      <p>
                        📢{" "}
                        {log.attackerName === "Sistema"
                          ? log.moveName
                          : `${log.attackerName.toUpperCase()} usou ${log.moveName}`}
                      </p>
                    )}
                    {log.effectivenessMessage === "super-effective" && (
                      <span className="text-emerald-400 block text-[9px] font-bold">
                        É super efetivo!
                      </span>
                    )}
                  </div>
                ))}
              </div>

              <div className="space-y-2">
                <div className="flex flex-col items-start">
                  <img
                    src={playerPokemon.spriteUrl}
                    alt="player"
                    className="w-16 h-16 object-contain pixelated ml-8 mb-2"
                    style={{ transform: "scaleX(-1)" }}
                  />
                  <div className="bg-slate-900 p-2 rounded-xl border border-slate-800 w-2/3 shadow-md">
                    <h3 className="font-bold text-xs text-emerald-400 capitalize">
                      {playerPokemon.name}{" "}
                      <span className="text-slate-500 font-mono text-[9px]">
                        Lv.{playerPokemon.level}
                      </span>
                    </h3>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden my-1">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-300"
                        style={{
                          width: `${(playerPokemon.currentHp / playerPokemon.stats.hp) * 100}%`,
                        }}
                      />
                    </div>
                    <p className="text-[9px] text-right text-slate-400 font-mono">
                      {playerPokemon.currentHp}/{playerPokemon.stats.hp} HP
                    </p>
                  </div>
                </div>

                {battleStatus === "waiting-player-input" ? (
                  <div className="grid grid-cols-2 gap-2">
                    {playerPokemon.moves.map((m) => {
                      const moveDetails = pokemonDb.moves.find(
                        (dbM) => dbM.id === m.moveId,
                      );
                      return (
                        <button
                          key={m.moveId}
                          onClick={() => executePlayerMove(m.moveId)}
                          className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-left text-xs font-bold flex flex-col shadow"
                        >
                          <span className="capitalize">
                            {moveDetails?.name || m.moveId}
                          </span>
                          <span className="text-[8px] text-slate-500 font-mono mt-0.5">
                            Cat: {moveDetails?.category} • Pwr:{" "}
                            {moveDetails?.power || 0}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {battleStatus === "player-victory" &&
                      battleType === "wild" && (
                        <button
                          onClick={capturePokemon}
                          className="w-full bg-yellow-500 text-slate-950 font-black p-3 rounded-xl text-xs uppercase tracking-wider"
                        >
                          🔴 Capturar Pokémon
                        </button>
                      )}
                    <button
                      onClick={exitEvent}
                      className="w-full bg-slate-800 border border-slate-700 text-white font-bold p-3 rounded-xl text-xs uppercase tracking-wider"
                    >
                      Concluir Turno
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        }

        // --- TELA 4: POKÉMART ---
        if (status === "shopping") {
          return (
            <div className="p-4 flex flex-col h-full bg-slate-950 justify-between">
              <div>
                <div className="flex justify-between items-center mb-6 bg-slate-900 p-3 rounded-xl border border-slate-800">
                  <h2 className="text-base font-black text-blue-400">
                    🏪 PokéMart da Rota
                  </h2>
                  <span className="text-sm font-bold text-amber-400 font-mono">
                    ${pokeDollars}
                  </span>
                </div>
                <div className="space-y-2">
                  {shopItems.map((item) => (
                    <div
                      key={item.id}
                      className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 flex justify-between items-center"
                    >
                      <div>
                        <h4 className="text-xs font-bold text-slate-200">
                          {item.name}
                        </h4>
                        <p className="text-[10px] text-slate-400">
                          {item.effect}
                        </p>
                      </div>
                      <button
                        onClick={() => buyItem(item.id, item.price)}
                        className="bg-blue-600 hover:bg-blue-500 font-mono text-xs px-3 py-1.5 rounded-lg active:scale-95 transition shadow-md"
                      >
                        ${item.price}
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* 🔥 BOTÃO CORRIGIDO: Agora dispara o exitShop do Zustand para avançar o andar no mapa */}
              <button
                onClick={() => useGameStore.getState().exitShop()}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold p-3 rounded-xl uppercase tracking-wider text-xs border border-slate-700 active:scale-95 transition"
              >
                Sair do PokéMart e Avançar
              </button>
            </div>
          );
        }

        // --- TELA 5: GAME OVER ---
        if (status === "game-over") {
          return (
            <div className="p-6 flex flex-col h-full justify-center items-center text-center bg-slate-950">
              <span className="text-4xl mb-2">💀</span>
              <h1 className="text-xl font-bold text-red-500 mb-2">
                Fim da Run!
              </h1>
              <p className="text-xs text-slate-500 max-w-[200px] mb-4">
                Todo o seu grupo de Pokémons foi completamente derrotado.
              </p>
              <button
                onClick={() => changeStatus("main-menu")}
                className="bg-slate-800 px-6 py-2 rounded-xl text-xs font-bold"
              >
                Voltar ao Menu
              </button>
            </div>
          );
        }

        return null;
      })()}
    </div>
  );
}
