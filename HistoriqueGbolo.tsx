/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useMatch, GboloRecord } from "../context/MatchContext";
import { AlertOctagon, Sparkles, Plus, Trophy, Award, Trash, HelpCircle, Share2, CornerRightDown, Quote } from "lucide-react";

export default function HistoriqueGbolo() {
  const { gboloHistory, triggerManualGbolo } = useMatch();

  // Manual Trigger Form
  const [showForm, setShowForm] = useState(false);
  const [winner, setWinner] = useState("");
  const [loser, setLoser] = useState("");
  const [winScore, setWinScore] = useState("");
  const [losScore, setLosScore] = useState("");
  const [word, setWord] = useState("");
  const [comment, setComment] = useState("");

  const handleManualInsert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!winner || !loser || !winScore || !losScore) return;

    const wS = parseInt(winScore) || 0;
    const lS = parseInt(losScore) || 0;
    
    let defaultComment = comment.trim();
    if (!defaultComment) {
      defaultComment = `Arbitrage rétroactif : ${winner} terrase ${loser} avec un score fleuve de ${wS} à ${lS} sur le plateau d'Abidjan !`;
    }

    triggerManualGbolo(winner, loser, wS, lS, word || "ODS9", defaultComment);

    // Reset Form
    setWinner("");
    setLoser("");
    setWinScore("");
    setLosScore("");
    setWord("");
    setComment("");
    setShowForm(false);
  };

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in p-1">
      
      {/* Page Header */}
      <div className="border-b pb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-black tracking-tight flex items-center gap-2 font-display">
            <Trophy className="h-6 w-6 text-amber-500" />
            Le Panthéon du Gbolo 🏺
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Reconstitution des fessées mémorables en clubs. Écart minimum : 80 points d'acharnement.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="inline-flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 active:scale-95 transition-all text-white font-extrabold text-xs px-4 py-2.5 rounded-xl shadow-xs cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Logger un Gbolo Arbitral Offline
        </button>
      </div>

      {/* Manual inserting form */}
      {showForm && (
        <div className="rounded-2xl border p-5 bg-card text-card-foreground border-slate-200 dark:border-slate-900 shadow-md animate-scale-up">
          <h2 className="text-xs font-black uppercase tracking-wider mb-4 text-emerald-500 font-mono">
            Formulaire d'Enregistrement de l'Arbitrage Rétroactif
          </h2>

          <form onSubmit={handleManualInsert} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Nom du Vainqueur :</label>
                <input
                  type="text"
                  required
                  value={winner}
                  onChange={(e) => setWinner(e.target.value)}
                  placeholder="Ex: Koffi l'Ancien"
                  className="w-full text-sm px-3.5 py-2 rounded-xl border bg-slate-500/5 focus:outline-hidden focus:ring-1 focus:ring-orange-500 border-slate-250 dark:border-slate-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Nom du Gbolotisé (Perdant) :</label>
                <input
                  type="text"
                  required
                  value={loser}
                  onChange={(e) => setLoser(e.target.value)}
                  placeholder="Ex: Bamba de Treich"
                  className="w-full text-sm px-3.5 py-2 rounded-xl border bg-slate-500/5 focus:outline-hidden focus:ring-1 focus:ring-orange-500 border-slate-250 dark:border-slate-800"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Score de Vainqueur :</label>
                <input
                  type="number"
                  required
                  value={winScore}
                  onChange={(e) => setWinScore(e.target.value)}
                  placeholder="Ex: 512"
                  className="w-full text-sm px-3.5 py-2 rounded-xl border bg-slate-500/5 focus:outline-hidden focus:ring-1 focus:ring-orange-500 border-slate-250 dark:border-slate-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Score de Perdant :</label>
                <input
                  type="number"
                  required
                  value={losScore}
                  onChange={(e) => setLosScore(e.target.value)}
                  placeholder="Ex: 310"
                  className="w-full text-sm px-3.5 py-2 rounded-xl border bg-slate-500/5 focus:outline-hidden focus:ring-1 focus:ring-orange-500 border-slate-250 dark:border-slate-800"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-400">Mot fatal ou marquant :</label>
                <input
                  type="text"
                  value={word}
                  onChange={(e) => setWord(e.target.value)}
                  placeholder="Ex: ENZYMATIQUE"
                  className="w-full text-sm px-3.5 py-2 rounded-xl border bg-slate-500/5 focus:outline-hidden focus:ring-1 focus:ring-orange-500 border-slate-250 dark:border-slate-800 uppercase"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-400">Commentaire croustillant du club :</label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Ex: Koffi Konan a humilié le cadet sur un coup de dictionnaire parfait... Les tambours du club ont résonné !"
                rows={3}
                className="w-full text-sm px-3.5 py-2 rounded-xl border bg-slate-500/5 focus:outline-hidden focus:ring-1 focus:ring-orange-500 border-slate-250 dark:border-slate-800"
              />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button
                type="submit"
                id="manual-log-btn"
                className="bg-orange-500 hover:bg-orange-600 text-white font-bold p-2.5 px-5 rounded-xl text-xs transition-all cursor-pointer"
              >
                Inscrire dans le marbre
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="bg-slate-800 text-slate-350 hover:bg-slate-755 font-bold p-2.5 px-5 rounded-xl text-xs transition-all cursor-pointer"
              >
                Annuler
              </button>
            </div>
          </form>
        </div>
      )}

      {/* History listing log */}
      <div className="space-y-4">
        {gboloHistory.length === 0 ? (
          <div className="p-16 text-center rounded-2xl border border-dashed text-slate-500 border-slate-300 dark:border-slate-800">
            <AlertOctagon className="h-10 w-10 mx-auto text-slate-600 mb-2" />
            <p className="text-sm font-semibold">Le Panthéon est calme.</p>
            <p className="text-xs text-slate-400 mt-1">Aucune fessée sévère de table n'a été recensée pour le moment !</p>
          </div>
        ) : (
          <div className="space-y-4">
            {gboloHistory.map((g) => {
              const diffClass =
                g.difference >= 150
                  ? "bg-rose-500 text-slate-950"
                  : g.difference >= 100
                  ? "bg-amber-500 text-slate-950"
                  : "bg-orange-500 text-white";

              return (
                <div
                  key={g.id}
                  className="rounded-2xl border bg-card text-card-foreground p-5 border-slate-200 dark:border-slate-900 shadow-xs relative overflow-hidden flex flex-col justify-between"
                >
                  {/* Decorative faint icon */}
                  <div className="absolute right-0 bottom-0 translate-x-3 translate-y-3 opacity-5 pointer-events-none">
                    <Trophy className="h-32 w-32" />
                  </div>

                  <div className="space-y-4">
                    {/* Header line of duel stats */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-slate-450 dark:text-slate-500">
                          {new Date(g.date).toLocaleDateString("fr-FR", {
                            day: "numeric",
                            month: "long",
                            year: "numeric"
                          })}
                        </span>
                        <span className="h-1.5 w-1.5 rounded-full bg-slate-500"></span>
                        <span className="text-[10px] font-mono uppercase bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded-sm">
                          MARQUEUR FATAL : <strong className="font-sans font-bold text-emerald-300">{g.keyWord}</strong>
                        </span>
                      </div>

                      {/* Score variance badge */}
                      <span className={`text-[10px] sm:text-xs font-mono font-black uppercase px-2.5 py-1 rounded-lg self-start ${diffClass}`}>
                        Écart : +{g.difference} pts !
                      </span>
                    </div>

                    {/* Actual Duel detail lines */}
                    <div className="grid grid-cols-12 gap-2 items-center">
                      <div className="col-span-4 text-left">
                        <p className="font-mono text-[9px] uppercase text-slate-550">VAINQUEUR</p>
                        <p className="font-black text-sm tracking-tight text-slate-800 dark:text-amber-400 truncate">{g.winnerName}</p>
                        <p className="text-lg font-mono font-black text-slate-600 dark:text-slate-350">{g.winnerScore} pts</p>
                      </div>

                      <div className="col-span-4 text-center text-slate-600 dark:text-slate-600 flex flex-col items-center">
                        <span className="text-[10px] font-mono tracking-widest font-black text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full">GBOLO !</span>
                        <CornerRightDown className="h-4 w-4 text-slate-700 mt-1 animate-bounce" />
                      </div>

                      <div className="col-span-4 text-right">
                        <p className="font-mono text-[9px] uppercase text-slate-550">VICTIME</p>
                        <p className="font-black text-sm tracking-tight text-slate-800 dark:text-slate-100 truncate">{g.loserName}</p>
                        <p className="text-lg font-mono font-black text-slate-600 dark:text-slate-350">{g.loserScore} pts</p>
                      </div>
                    </div>

                    {/* Highly fun commentary block */}
                    <div className="bg-slate-500/5 rounded-xl p-3 border border-slate-200 dark:border-slate-850 relative italic text-xs leading-relaxed text-slate-800 dark:text-slate-300">
                      <Quote className="h-4 w-4 text-slate-600 absolute left-2 top-2 opacity-20" />
                      <p className="pl-6 pt-1 font-sans">
                        {g.comment}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
