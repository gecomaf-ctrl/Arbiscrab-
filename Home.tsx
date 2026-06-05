/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMatch } from "../context/MatchContext";
import { Link, useNavigate } from "react-router-dom";
import { Award, BarChart3, ChevronRight, Play, Swords, UserCheck, Users, Trophy, AlertTriangle, HelpCircle } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

export default function Home() {
  const { players, queue, currentMatch, gboloHistory, rotationMode, startMatch, setupMatch } = useMatch();
  const navigate = useNavigate();

  // Find Leaderboard metrics
  const sortedPlayers = [...players].sort((a, b) => b.wins - a.wins);
  const topCraque = sortedPlayers[0];
  const topGbolomaster = [...players].sort((a, b) => b.gbolosInflicted - a.gbolosInflicted)[0];
  const mainGbolologue = [...players].sort((a, b) => b.gbolosSuffered - a.gbolosSuffered)[0];
  const recordScore = [...players].sort((a, b) => b.highScore - a.highScore)[0];

  // Prepare chart data: recent Gbolo point differences
  const chartData = gboloHistory.slice(0, 6).map((g) => ({
    name: `${g.winnerName.split(" ")[0]} vs ${g.loserName.split(" ")[0]}`,
    "Écart de score": g.difference,
    winner: g.winnerName,
    loser: g.loserName,
  })).reverse();

  // Handle launching matchmaking for top 2 queue players
  const handleQuickMatch = () => {
    if (queue.length >= 2) {
      setupMatch(queue[0], queue[1]);
      navigate("/match");
    } else {
      navigate("/gestion-joueurs");
    }
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in p-1">
      
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-r from-amber-600 to-orange-600 text-white p-6 md:p-8 shadow-xl">
        <div className="absolute right-0 bottom-0 top-0 w-1/3 opacity-15 pointer-events-none hidden md:block">
          <svg className="w-full h-full text-white" viewBox="0 0 100 100" fill="currentColor">
            <path d="M10 20 L25 10 L40 20 L40 50 L25 60 Z" />
            <path d="M50 40 L65 30 L80 40 L80 70 L65 80 Z" />
          </svg>
        </div>
        <div className="relative z-10 space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-md">
            <Swords className="h-3.5 w-3.5 text-amber-300 animate-bounce" /> Mode Arc-en-Ciel & Arbitrage Pro
          </div>
          <h1 className="text-2.5xl md:text-4xl font-black tracking-tight leading-none font-display">
            La Console d'Arbitrage Ô Scrabble Arena !
          </h1>
          <p className="text-sm md:text-base text-amber-50 rounded-lg">
            Gérez les rotations automatiques <strong className="text-white">Montante-Descendante</strong>, suivez les duels en direct et loggez les mémorables <strong className="text-yellow-300">Gbolos</strong> (défaites de 80 points et plus) pour le Panthéon du club.
          </p>
          
          <div className="pt-2 flex flex-wrap gap-3">
            {currentMatch.status === "active" || currentMatch.status === "paused" ? (
              <Link
                to="/match"
                className="inline-flex items-center gap-2 bg-yellow-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl hover:bg-yellow-300 transition-all shadow-md text-sm active:scale-95"
              >
                <Play className="h-4 w-4 fill-current text-slate-950" /> Reprendre le Duel en cours
              </Link>
            ) : queue.length >= 2 ? (
              <button
                id="launch-duel-btn"
                onClick={handleQuickMatch}
                className="inline-flex items-center gap-2 bg-slate-900 text-white font-bold px-5 py-2.5 rounded-xl hover:bg-slate-800 transition-all shadow-md text-sm cursor-pointer active:scale-95"
              >
                <Swords className="h-4 w-4" /> Lancer : {players.find(p => p.id === queue[0])?.name || "P1"} vs {players.find(p => p.id === queue[1])?.name || "P2"}
              </button>
            ) : (
              <Link
                to="/gestion-joueurs"
                className="inline-flex items-center gap-2 bg-white text-orange-700 font-bold px-5 py-2.5 rounded-xl hover:bg-orange-50 transition-all shadow-md text-sm active:scale-95"
              >
                <Users className="h-4 w-4" /> Enregistrer des Joueurs
              </Link>
            )}

            <Link
              to="/historique-gbolo"
              className="inline-flex items-center gap-1.5 bg-orange-700/40 text-white border border-white/20 px-4 py-2.5 rounded-xl hover:bg-orange-700/65 transition-all text-sm"
            >
              Le Panthéon du Gbolo <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Quick State Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {topCraque && (
          <div className="p-4 rounded-2xl border bg-card text-card-foreground shadow-xs border-slate-200 dark:border-slate-900">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Le Maître du Plateau</p>
                <h3 className="font-bold text-sm tracking-tight truncate max-w-[150px]">{topCraque.name}</h3>
                <p className="text-lg font-black text-amber-500">{topCraque.wins} Victoires</p>
              </div>
              <div className="p-2 bg-amber-500/10 rounded-xl text-amber-500">
                <Trophy className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2 italic font-mono">Nickname: "{topCraque.nickname}"</p>
          </div>
        )}

        {topGbolomaster && (
          <div className="p-4 rounded-2xl border bg-card text-card-foreground shadow-xs border-slate-200 dark:border-slate-900">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Le Roi de la Fessée</p>
                <h3 className="font-bold text-sm tracking-tight truncate max-w-[150px]">{topGbolomaster.name}</h3>
                <p className="text-lg font-black text-orange-500">{topGbolomaster.gbolosInflicted} Gbolos Infligés</p>
              </div>
              <div className="p-2 bg-orange-500/10 rounded-xl text-orange-500">
                <Award className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2 italic font-mono">Le roi des coups fatals.</p>
          </div>
        )}

        {mainGbolologue && (
          <div className="p-4 rounded-2xl border bg-card text-card-foreground shadow-xs border-slate-200 dark:border-slate-900">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Le Gbolologue d'Honneur</p>
                <h3 className="font-bold text-sm tracking-tight truncate max-w-[150px]">{mainGbolologue.name}</h3>
                <p className="text-lg font-black text-rose-500">{mainGbolologue.gbolosSuffered} Gbolos Encaissés</p>
              </div>
              <div className="p-2 bg-rose-500/10 rounded-xl text-rose-500">
                <AlertTriangle className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2 italic font-mono">Boit le calice jusqu'à la lie.</p>
          </div>
        )}

        {recordScore && (
          <div className="p-4 rounded-2xl border bg-card text-card-foreground shadow-xs border-slate-200 dark:border-slate-900">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 font-mono">Record de Points</p>
                <h3 className="font-bold text-sm tracking-tight truncate max-w-[150px]">{recordScore.name}</h3>
                <p className="text-lg font-black text-emerald-500">{recordScore.highScore} pts</p>
              </div>
              <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-500">
                <BarChart3 className="h-4.5 w-4.5" />
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-2 italic font-mono">C'est du dictionnaire complet !</p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Waiting queue & rotation summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black tracking-tight flex items-center gap-1.5 font-display">
              <Users className="h-4.5 w-4.5 text-amber-500" />
              Rotation Waitlist ({queue.length})
            </h2>
            <Link to="/setup-rotation" className="text-xs font-semibold text-orange-500 hover:underline">
              Gérer
            </Link>
          </div>

          <div className="rounded-2xl border p-4 bg-card text-card-foreground space-y-3.5 border-slate-200 dark:border-slate-900/90 shadow-xs">
            <div className="flex items-center justify-between border-b pb-2 border-slate-100 dark:border-slate-900">
              <span className="text-xs text-slate-400 font-semibold font-mono">MODE DE ROTATION :</span>
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-orange-500/10 text-orange-400 capitalize">
                {rotationMode === "montante" ? "Montante-Descendante" : rotationMode === "amicale" ? "Amical" : "Défi Libre"}
              </span>
            </div>

            {queue.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500 space-y-2">
                <p>Aucun joueur dans la file d'attente d'arbitrage actuellement.</p>
                <Link to="/gestion-joueurs" className="inline-flex text-orange-500 font-bold hover:underline">
                  Ajouter des joueurs +
                </Link>
              </div>
            ) : (
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {queue.map((pId, idx) => {
                  const p = players.find((pl) => pl.id === pId);
                  if (!p) return null;
                  const isP1orP2 = idx < 2 && currentMatch.status === "setup";
                  return (
                    <div
                      key={pId}
                      className={`flex items-center justify-between p-2.5 rounded-xl border transition-all ${
                        idx === 0
                          ? "bg-amber-500/10 border-amber-500/25 dark:bg-amber-500/5 text-amber-500 font-semibold"
                          : idx === 1
                          ? "bg-orange-500/10 border-orange-500/25 dark:bg-orange-500/5 text-orange-500"
                          : "bg-slate-500/5 border-transparent text-slate-350"
                      }`}
                    >
                      <div className="flex items-center gap-2 max-w-[80%]">
                        <span className="text-xs font-mono font-bold bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-200 px-1.5 py-0.5 rounded-md">
                          #{idx + 1}
                        </span>
                        <div className="truncate text-xs">
                          <p className="font-bold truncate text-slate-800 dark:text-slate-100">{p.name}</p>
                          <p className="text-[10px] text-slate-400 font-mono">"{p.nickname}" • {p.rank}</p>
                        </div>
                      </div>
                      
                      {idx < 2 ? (
                        <span className="text-[9px] font-mono tracking-wider font-extrabold uppercase bg-amber-500/10 dark:bg-amber-400/15 text-amber-400 px-1.5 py-0.5 rounded-md">
                          Glaive
                        </span>
                      ) : (
                        <span className="text-[9px] font-mono text-slate-400">File</span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Charts and statistics */}
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-base font-black tracking-tight flex items-center gap-1.5 font-display">
            <BarChart3 className="h-4.5 w-4.5 text-orange-500" />
            Statistiques & Intensité des Duels (Le Gbolomètre)
          </h2>

          <div className="rounded-2xl border p-4 bg-card text-card-foreground border-slate-200 dark:border-slate-900/90 shadow-xs flex flex-col justify-between h-[340px]">
            <div>
              <p className="text-xs text-slate-400 font-semibold">Tension Récente : Écarts de scores des derniers duels (points)</p>
            </div>

            {gboloHistory.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-xs text-slate-500 space-y-1">
                <HelpCircle className="h-8 w-8 text-slate-600 animate-pulse" />
                <p>Aucun historique enregistré pour dresser le Gbolomètre.</p>
                <p className="text-[10px] text-slate-600">Progressez puis terminez un match pour tracer les stats !</p>
              </div>
            ) : (
              <div className="flex-1 w-full min-h-[220px] pt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <XAxis
                      dataKey="name"
                      stroke="#888888"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={10}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `${value} pts`}
                    />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          const val = payload[0].value;
                          const isGbolo = (val as number) >= 80;
                          return (
                            <div className="p-3 bg-slate-900 border border-slate-800 text-white rounded-xl text-xs space-y-1 shadow-md">
                              <p className="font-bold border-b border-white/10 pb-1 mb-1">{data.winner} vs {data.loser}</p>
                              <p>Écart : <strong className={isGbolo ? "text-rose-400" : "text-emerald-400"}>{val} points</strong></p>
                              <p className="text-[10px] text-slate-400 italic max-w-[200px]">{isGbolo ? "Match classé Gbolo !" : "Match serré !"}</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="Écart de score" radius={[6, 6, 0, 0]}>
                      {chartData.map((entry, index) => {
                        const isGbolo = entry["Écart de score"] >= 80;
                        return (
                          <Cell
                            key={`cell-${index}`}
                            fill={isGbolo ? "#ef4444" : "#10b981"}
                          />
                        );
                      })}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            
            <div className="flex items-center gap-4 text-[10px] text-slate-400 font-mono border-t pt-2 border-slate-100 dark:border-slate-900/90">
              <span className="flex items-center gap-1.1">
                <span className="h-2 w-2 rounded-full bg-rose-500 inline-block"></span> Gbolo (Écart ≥ 80 pts)
              </span>
              <span className="flex items-center gap-1.1">
                <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block"></span> Duel standard (Écart &lt; 80 pts)
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
