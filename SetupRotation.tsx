/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useMatch, PlayerRank } from "../context/MatchContext";
import { Plus, Trash2, ArrowUp, ArrowDown, Users, RotateCw, Sparkles, UserX, Award, HelpCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function SetupRotation() {
  const {
    players,
    queue,
    rotationMode,
    setRotationMode,
    addPlayer,
    deletePlayer,
    addToQueue,
    removeFromQueue,
    reorderQueue,
    clearQueue,
    setupMatch
  } = useMatch();

  const [name, setName] = useState("");
  const [nickname, setNickname] = useState("");
  const [rank, setRank] = useState<PlayerRank>("Apprenti");
  const [errorMessage, setErrorMessage] = useState("");

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    // Direct check if player exists
    const duplicate = players.find(p => p.name.toLowerCase() === name.trim().toLowerCase());
    if (duplicate) {
      setErrorMessage("Ce digne joueur est déjà enregistré dans l'Arene !");
      setTimeout(() => setErrorMessage(""), 3000);
      return;
    }

    addPlayer(name.trim(), nickname.trim() || "Le Challengeur", rank);
    setName("");
    setNickname("");
    setRank("Apprenti");
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    reorderQueue(index, index - 1);
  };

  const handleMoveDown = (index: number) => {
    if (index === queue.length - 1) return;
    reorderQueue(index, index + 1);
  };

  const seedQueueFromAll = () => {
    // Add all registered players who aren't yet in the queue
    players.forEach((p) => {
      if (!queue.includes(p.id)) {
        addToQueue(p.id);
      }
    });
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in p-1">
      
      {/* Page Header */}
      <div className="border-b pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-black tracking-tight flex items-center gap-2 font-display">
            <RotateCw className="h-6 w-6 text-orange-500 animate-spin-slow" />
            Gestion des Joueurs & Rotation
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Gérez le banc des ambianceurs, configurez les règles de table et ordonnez les duels.
          </p>
        </div>

        {/* Mode selector tab */}
        <div className="flex bg-slate-100 dark:bg-slate-900/90 p-1 rounded-xl border border-slate-200 dark:border-slate-850 self-start">
          <button
            onClick={() => setRotationMode("montante")}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              rotationMode === "montante"
                ? "bg-orange-500 text-white shadow-xs"
                : "text-slate-450 hover:text-slate-100"
            }`}
          >
            Montante-Descendante
          </button>
          <button
            onClick={() => setRotationMode("amicale")}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              rotationMode === "amicale"
                ? "bg-orange-500 text-white shadow-xs"
                : "text-slate-450 hover:text-slate-100"
            }`}
          >
            Tournoi Amical
          </button>
          <button
            onClick={() => setRotationMode("libre")}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
              rotationMode === "libre"
                ? "bg-orange-500 text-white shadow-xs"
                : "text-slate-450 hover:text-slate-100"
            }`}
          >
            Défi Libre
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Form & Queue Administration */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Form to add player */}
          <div className="rounded-2xl border p-5 bg-card text-card-foreground border-slate-200 dark:border-slate-900 shadow-xs">
            <h2 className="text-sm font-black uppercase tracking-wider mb-4 text-slate-500 font-mono flex items-center gap-2">
              <Plus className="h-4 w-4 text-orange-500" /> Enregistrer un Compétiteur
            </h2>

            <form onSubmit={handleRegister} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Nom complet / Pseudo Club :</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Kouamé Konan, Bahi Junior"
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border bg-slate-500/5 focus:outline-hidden focus:ring-2 focus:ring-orange-500/50 border-slate-250 dark:border-slate-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Surnom Gbolo ou de scène :</label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  placeholder="Ex: Le Dictionnaire, L'As des Mots"
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border bg-slate-500/5 focus:outline-hidden focus:ring-2 focus:ring-orange-500/50 border-slate-250 dark:border-slate-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Rang initial dans l'Arène :</label>
                <select
                  value={rank}
                  onChange={(e) => setRank(e.target.value as PlayerRank)}
                  className="w-full text-sm px-3.5 py-2.5 rounded-xl border bg-slate-900/90 text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-orange-500/50 border-slate-250 dark:border-slate-800"
                >
                  <option value="Maître">👑 Maître de l'Arène</option>
                  <option value="Craque">🔥 Craque (Pro)</option>
                  <option value="Apprenti">🌱 Apprenti des Mots</option>
                  <option value="Gbolomaster">☠️ Gbolomaster (Donneur)</option>
                  <option value="Gbolologue">🍲 Gbolologue Sévère (Receveur)</option>
                </select>
              </div>

              {errorMessage && (
                <p className="text-xs font-bold text-rose-500 animate-pulse">{errorMessage}</p>
              )}

              <button
                type="submit"
                id="submit-player-btn"
                className="w-full bg-orange-500 hover:bg-orange-600 active:scale-98 transition-all text-white font-bold py-2.5 rounded-xl text-sm cursor-pointer"
              >
                Inscrire dans le Dôme
              </button>
            </form>
          </div>

          {/* Queue management buttons and actions */}
          <div className="rounded-2xl border p-5 bg-card text-card-foreground border-slate-200 dark:border-slate-900 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b pb-2.5 border-slate-200 dark:border-slate-850">
              <h2 className="text-xs font-black uppercase tracking-wider text-slate-500 font-mono">
                Banc d'Attente de Rotation
              </h2>
              <span className="text-xs font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded-full font-mono">
                {queue.length} Présents
              </span>
            </div>

            {queue.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500 space-y-3">
                <p>Aucun joueur positionné sur la table des rotations.</p>
                <button
                  type="button"
                  onClick={seedQueueFromAll}
                  className="inline-flex text-orange-500 text-xs font-bold hover:underline cursor-pointer"
                >
                  Ajouter tous les inscrits +
                </button>
              </div>
            ) : (
              <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
                {queue.map((pId, index) => {
                  const p = players.find((pl) => pl.id === pId);
                  if (!p) return null;
                  return (
                    <div
                      key={pId}
                      className="flex items-center justify-between p-2.5 bg-slate-500/5 border border-slate-200 dark:border-slate-850 rounded-xl"
                    >
                      <div className="flex items-center gap-2 max-w-[65%]">
                        <span className="text-xs font-mono font-black bg-slate-800 text-slate-200 h-6 w-6 rounded-md flex items-center justify-center">
                          {index + 1}
                        </span>
                        <div className="truncate text-xs">
                          <p className="font-bold truncate text-slate-800 dark:text-slate-100">{p.name}</p>
                          <p className="text-[10px] text-slate-400 truncate">"{p.nickname}"</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleMoveUp(index)}
                          disabled={index === 0}
                          className="p-1 rounded-md bg-slate-400/10 hover:bg-slate-400/20 text-slate-350 disabled:opacity-30 disabled:pointer-events-none"
                          title="Monter"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => handleMoveDown(index)}
                          disabled={index === queue.length - 1}
                          className="p-1 rounded-md bg-slate-400/10 hover:bg-slate-400/20 text-slate-350 disabled:opacity-30 disabled:pointer-events-none"
                          title="Descendre"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          onClick={() => removeFromQueue(p.id)}
                          className="p-1 rounded-md bg-rose-500/10 hover:bg-rose-500/20 text-rose-400"
                          title="Retirer de la file"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {queue.length > 0 && (
              <button
                onClick={clearQueue}
                className="w-full border border-rose-500/20 hover:border-rose-500/40 text-rose-500 dark:text-rose-450 text-xs font-bold py-2 rounded-xl transition-all cursor-pointer"
              >
                Vider le banc des rotations
              </button>
            )}
          </div>

        </div>

        {/* Right Column: Contender Cards & Profiles */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-black tracking-tight flex items-center gap-1.5 font-display">
              <Users className="h-4.5 w-4.5 text-orange-500" />
              Répertoire de l'Arène ({players.length} Joueurs)
            </h2>
          </div>

          {players.length === 0 ? (
            <div className="p-12 text-center rounded-2xl border border-dashed text-slate-500 border-slate-300 dark:border-slate-800">
              <UserX className="h-10 w-10 mx-auto text-slate-600 mb-2" />
              <p className="text-sm font-semibold">Aucun joueur enregistré actuellement.</p>
              <p className="text-xs text-slate-400 mt-1">Utilisez le formulaire pour enregistrer les dicos vivants !</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {players.map((p) => {
                const isInWaitlist = queue.includes(p.id);
                const rankColor =
                  p.rank === "Maître"
                    ? "border-amber-500/30 text-amber-500 bg-amber-500/5"
                    : p.rank === "Gbolomaster"
                    ? "border-orange-500/30 text-orange-500 bg-orange-500/5"
                    : p.rank === "Craque"
                    ? "border-violet-500/30 text-violet-500 bg-violet-500/5"
                    : p.rank === "Gbolologue"
                    ? "border-rose-500/30 text-rose-500 bg-rose-500/5"
                    : "border-slate-500/30 text-slate-400 bg-slate-500/5";

                return (
                  <div
                    key={p.id}
                    className="p-4 rounded-2xl border bg-card text-card-foreground border-slate-200 dark:border-slate-900 flex flex-col justify-between shadow-xs hover:border-orange-500/30 transition-all group"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-bold text-sm tracking-tight text-slate-800 dark:text-slate-100">{p.name}</h3>
                          <p className="text-xs text-amber-500 font-mono italic">"{p.nickname}"</p>
                        </div>
                        <span className={`text-[9px] font-mono tracking-wider font-extrabold uppercase px-1.5 py-0.5 rounded-md border ${rankColor}`}>
                          {p.rank}
                        </span>
                      </div>

                      {/* Stat summary */}
                      <div className="grid grid-cols-3 gap-1 bg-slate-500/5 rounded-lg p-2 text-center text-[10px] font-mono text-slate-400">
                        <div>
                          <p className="font-extrabold text-slate-800 dark:text-slate-200">{p.wins}-{p.losses}</p>
                          <p className="text-[8px] text-slate-400 uppercase">W/L Ratio</p>
                        </div>
                        <div>
                          <p className="font-extrabold text-orange-400">{p.gbolosInflicted}</p>
                          <p className="text-[8px] text-slate-400 uppercase">Donnés</p>
                        </div>
                        <div>
                          <p className="font-extrabold text-rose-500">{p.gbolosSuffered}</p>
                          <p className="text-[8px] text-slate-400 uppercase">Reçus</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t pt-2.5 mt-3.5 border-slate-200 dark:border-slate-850">
                      <span className="text-[9px] text-slate-400 font-mono">Max: {p.highScore} pts</span>
                      
                      <div className="flex items-center gap-2">
                        {isInWaitlist ? (
                          <button
                            onClick={() => removeFromQueue(p.id)}
                            className="text-[10px] bg-slate-500/10 hover:bg-slate-500/20 text-slate-400 font-bold px-2 py-1 rounded-md transition-all cursor-pointer"
                          >
                            Retirer de Table
                          </button>
                        ) : (
                          <button
                            onClick={() => addToQueue(p.id)}
                            className="text-[10px] bg-orange-500/15 hover:bg-orange-500/25 text-orange-400 font-bold px-2.5 py-1 rounded-md transition-all cursor-pointer"
                          >
                            Mettre en file
                          </button>
                        )}

                        <button
                          onClick={() => deletePlayer(p.id)}
                          className="p-1 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-all opacity-0 group-hover:opacity-100 cursor-pointer"
                          title="Supprimer définitivement"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
