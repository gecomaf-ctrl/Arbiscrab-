/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useMatch } from "../context/MatchContext";
import { ThemeProvider, useTheme } from "../context/ThemeContext";
import { Trophy, HelpCircle, AlertOctagon, RotateCcw, Play, Pause, CheckCircle2, AlertTriangle, Sparkles, Wand2, RefreshCw, Undo, HelpCircle as HelpIcon, Flame } from "lucide-react";

export default function Match() {
  const { theme } = useTheme();
  const {
    players,
    queue,
    currentMatch,
    setupMatch,
    startMatch,
    pauseMatch,
    addTurn,
    invalidateTurn,
    undoTurn,
    endMatch,
    resetCurrentMatch
  } = useMatch();

  // Pickers for Setup State
  const [p1Id, setP1Id] = useState("");
  const [p2Id, setP2Id] = useState("");
  const [initTimer, setInitTimer] = useState(15); // minutes

  // Turn Entry Form State
  const [word, setWord] = useState("");
  const [scoreInput, setScoreInput] = useState("");
  const [isScrabble, setIsScrabble] = useState(false); // +50 pts bonus

  // AI Verification State
  const [verifyWord, setVerifyWord] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationResult, setVerificationResult] = useState<{
    valid: boolean;
    definition: string;
    funnyComment: string;
    pointsEstimate: number;
  } | null>(null);

  // AI Suggestion State
  const [rackInput, setRackInput] = useState("");
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestions, setSuggestions] = useState<Array<{
    word: string;
    score: number;
    definition: string;
  }>>([]);

  // Match ending overlay comment
  const [customComment, setCustomComment] = useState("");
  const [showEndModal, setShowEndModal] = useState(false);

  const player1 = players.find(p => p.id === currentMatch.player1Id);
  const player2 = players.find(p => p.id === currentMatch.player2Id);

  // Auto populate setup picks from top queue players
  useEffect(() => {
    if (currentMatch.status === "setup" && queue.length >= 2) {
      if (!p1Id) setP1Id(queue[0]);
      if (!p2Id) setP2Id(queue[1]);
    }
  }, [queue, currentMatch.status, p1Id, p2Id]);

  const handleCreateMatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!p1Id || !p2Id || p1Id === p2Id) return;
    setupMatch(p1Id, p2Id);
    // Overriding timers
    currentMatch.timeRemaining1 = initTimer * 60;
    currentMatch.timeRemaining2 = initTimer * 60;
    startMatch();
  };

  const handleAddTurnSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedScore = parseInt(scoreInput) || 0;
    const finalScore = parsedScore + (isScrabble ? 50 : 0);
    const activeId = currentMatch.activePlayerId;

    if (!activeId) return;
    addTurn(activeId, word || "PASSE", finalScore, isScrabble);

    // Reset fields
    setWord("");
    setScoreInput("");
    setIsScrabble(false);
    setVerificationResult(null); // Clear previous quick verify
  };

  // Convert seconds to MM:SS format
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  // Live checker with server-side AI
  const handleVerifyWord = async () => {
    if (!verifyWord.trim()) return;
    setIsVerifying(true);
    setVerificationResult(null);

    try {
      const res = await fetch("/api/referee/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: verifyWord }),
      });
      const data = await res.json();
      setVerificationResult(data);

      // Autofill fields
      setWord(verifyWord.toUpperCase());
      setScoreInput((data.pointsEstimate || "").toString());
    } catch (err) {
      console.error(err);
      setVerificationResult({
        valid: true,
        definition: "Dictionnaire indisponible",
        funnyComment: "Wara, l'arbitre a validé le mot d'instinct !",
        pointsEstimate: 12
      });
    } finally {
      setIsVerifying(false);
    }
  };

  // Live rack options with server-side AI
  const handleSuggestRack = async () => {
    if (!rackInput.trim()) return;
    setIsSuggesting(true);
    setSuggestions([]);

    try {
      const res = await fetch("/api/referee/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rack: rackInput }),
      });
      const data = await res.json();
      if (data.suggestions) {
        setSuggestions(data.suggestions);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSuggesting(false);
    }
  };

  const handleEndMatchConfirm = () => {
    endMatch(customComment);
    setShowEndModal(false);
    setCustomComment("");
  };

  const switchActivePlayerManual = () => {
    if (!currentMatch.player1Id) return;
    const currentActive = currentMatch.activePlayerId;
    const otherId = currentActive === currentMatch.player1Id ? currentMatch.player2Id : currentMatch.player1Id;
    currentMatch.activePlayerId = otherId;
    // Simple state trigger
    addTurn("", "PASS", 0);
    undoTurn();
  };

  // SETUP VIEW
  if (currentMatch.status === "setup" || !player1 || !player2) {
    const availablePlayers = players;

    return (
      <div className="max-w-xl w-full mx-auto space-y-6 md:space-y-8 py-4 animate-fade-in">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-black tracking-tight font-display flex items-center justify-center gap-1.5">
            <Trophy className="h-6 w-6 text-amber-500" />
            Nouveau Duel d'Arbitrage
          </h1>
          <p className="text-xs text-slate-400">
            Configurez les combattants du plateau et lancez les pendules.
          </p>
        </div>

        <div className="rounded-2xl border p-6 bg-card text-card-foreground border-slate-200 dark:border-slate-900 shadow-md">
          <form onSubmit={handleCreateMatch} className="space-y-5">
            
            {/* Player 1 Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                Joueur 1 (Glaive Gauche) :
              </label>
              <select
                value={p1Id}
                onChange={(e) => setP1Id(e.target.value)}
                className="w-full text-sm px-3.5 py-3 rounded-xl border bg-slate-900 text-slate-100 border-slate-250 dark:border-slate-800 focus:ring-2 focus:ring-orange-500/50 focus:outline-hidden"
              >
                <option value="">-- Sélectionner Player 1 --</option>
                {availablePlayers.map((p) => (
                  <option key={p.id} value={p.id} disabled={p.id === p2Id}>
                    {p.name} "{p.nickname}" ({p.rank})
                  </option>
                ))}
              </select>
            </div>

            {/* Player 2 Selection */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                Joueur 2 (Glaive Droit) :
              </label>
              <select
                value={p2Id}
                onChange={(e) => setP2Id(e.target.value)}
                className="w-full text-sm px-3.5 py-3 rounded-xl border bg-slate-900 text-slate-100 border-slate-250 dark:border-slate-800 focus:ring-2 focus:ring-orange-500/50 focus:outline-hidden"
              >
                <option value="">-- Sélectionner Player 2 --</option>
                {availablePlayers.map((p) => (
                  <option key={p.id} value={p.id} disabled={p.id === p1Id}>
                    {p.name} "{p.nickname}" ({p.rank})
                  </option>
                ))}
              </select>
            </div>

            {/* Standard Timer Selector */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">
                Compteur d'Échecs (Chaque Player) :
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[10, 15, 20, 25].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setInitTimer(t)}
                    className={`py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      initTimer === t
                        ? "bg-orange-500 text-white border-orange-500 shadow-xs"
                        : "bg-slate-500/5 border-slate-250 dark:border-slate-800 text-slate-400"
                    }`}
                  >
                    {t} min
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={!p1Id || !p2Id || p1Id === p2Id}
              id="start-match-btn"
              className="w-full bg-linear-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 active:scale-98 transition-all text-white font-extrabold py-3 rounded-2xl text-sm shadow-md disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            >
              Initialiser l'Arbitrage
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ACTIVE OR MATCH FINISHED VIEW
  const isActive = currentMatch.status === "active";
  const isPaused = currentMatch.status === "paused";
  const isFinished = currentMatch.status === "finished";

  const activeP1 = currentMatch.activePlayerId === currentMatch.player1Id;
  const scoreDiff = Math.abs(currentMatch.player1Score - currentMatch.player2Score);
  const potentialGbolo = scoreDiff >= 80;

  return (
    <div className="space-y-6 md:space-y-8 animate-fade-in p-1 max-w-4xl mx-auto">
      
      {/* Upper Status Banner & Timer Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b pb-4 border-slate-200 dark:border-slate-850">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full animate-ping ${
            isActive ? "bg-emerald-500" : isPaused ? "bg-amber-500" : "bg-slate-500"
          }`}></span>
          <span className="text-xs font-mono font-bold tracking-wider uppercase text-slate-400">
            {isFinished ? "Match cloturé" : isActive ? "Arbitrage en cours..." : "Pendule Suspendue"}
          </span>
          {potentialGbolo && (
            <span className="text-[10px] font-bold text-rose-500 bg-rose-500/10 px-2 py-0.5 rounded-full flex items-center gap-1 uppercase font-mono animate-pulse">
              <Flame className="h-3 w-3" /> Climat Gbolo !
            </span>
          )}
        </div>

        {/* Timer Control Buttons */}
        <div className="flex items-center gap-2">
          {!isFinished && (
            <>
              {isActive ? (
                <button
                  onClick={pauseMatch}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-amber-500/20 text-amber-500 hover:bg-amber-500/5 cursor-pointer"
                >
                  <Pause className="h-3.5 w-3.5" /> Suspendre
                </button>
              ) : (
                <button
                  onClick={startMatch}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/5 cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5" /> Lancer Pendule
                </button>
              )}
              
              <button
                onClick={switchActivePlayerManual}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-500/5 hover:bg-slate-500/10 text-slate-400 cursor-pointer"
                title="Donner le tour à l'autre joueur sans score"
              >
                Passer la Main
              </button>
            </>
          )}

          <button
            onClick={() => {
              if (confirm("Confirmez-vous l'annulation et la réinitialisation de ce match ?")) {
                resetCurrentMatch();
              }
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 cursor-pointer"
          >
            {isFinished ? "Retour à l'Arbitrage" : "Annuler Match"}
          </button>
        </div>
      </div>

      {/* Duel scoreboard side-by-side cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Player 1 Card */}
        <div className={`rounded-2xl border p-4 transition-all relative overflow-hidden ${
          activeP1 && isActive
            ? "border-amber-500/55 bg-amber-500/5 shadow-md flex flex-col justify-between"
            : "border-slate-200 dark:border-slate-900 bg-card"
        }`}>
          {activeP1 && isActive && (
            <div className="absolute right-3 top-3 px-2 py-0.5 rounded-sm bg-amber-500 text-slate-950 font-mono text-[9px] font-black uppercase tracking-wider">
              En Jeu
            </div>
          )}
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-wider font-extrabold uppercase text-slate-400">Joueur Gauche</span>
            <h2 className="text-xl font-bold truncate text-slate-800 dark:text-slate-100">{player1.name}</h2>
            <p className="text-xs text-amber-500 font-mono">"{player1.nickname}" • {player1.rank}</p>
          </div>

          <div className="flex items-baseline justify-between mt-6">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-450 font-mono">TEMPS RESTANT</span>
              <p className={`text-2xl font-mono font-black ${currentMatch.timeRemaining1 < 120 ? "text-rose-500 animate-pulse" : "text-slate-300"}`}>
                {formatTime(currentMatch.timeRemaining1)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-450 font-mono">SCORE CUMULÉ</span>
              <p className="text-5xl font-mono font-black text-amber-500">{currentMatch.player1Score}</p>
            </div>
          </div>
        </div>

        {/* Player 2 Card */}
        <div className={`rounded-2xl border p-4 transition-all relative overflow-hidden ${
          !activeP1 && isActive
            ? "border-orange-500/55 bg-orange-500/5 shadow-md flex flex-col justify-between"
            : "border-slate-200 dark:border-slate-900 bg-card"
        }`}>
          {!activeP1 && isActive && (
            <div className="absolute right-3 top-3 px-2 py-0.5 rounded-sm bg-orange-500 text-slate-950 font-mono text-[9px] font-black uppercase tracking-wider">
              En Jeu
            </div>
          )}
          <div className="space-y-1">
            <span className="text-[10px] font-mono tracking-wider font-extrabold uppercase text-slate-400">Joueur Droit</span>
            <h2 className="text-xl font-bold truncate text-slate-800 dark:text-slate-100">{player2.name}</h2>
            <p className="text-xs text-orange-500 font-mono">"{player2.nickname}" • {player2.rank}</p>
          </div>

          <div className="flex items-baseline justify-between mt-6">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-450 font-mono">TEMPS RESTANT</span>
              <p className={`text-2xl font-mono font-black ${currentMatch.timeRemaining2 < 120 ? "text-rose-500 animate-pulse" : "text-slate-300"}`}>
                {formatTime(currentMatch.timeRemaining2)}
              </p>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-450 font-mono">SCORE CUMULÉ</span>
              <p className="text-5xl font-mono font-black text-orange-500">{currentMatch.player2Score}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main split work dashboard: Recording section vs Turn logs ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Form & Spell checking */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Post active play panel */}
          {!isFinished && (
            <div className="rounded-2xl border p-5 bg-card text-card-foreground border-slate-200 dark:border-slate-900 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b pb-2 borders-slate-100 dark:border-slate-900">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-amber-500" />
                  Valider un mot pour : {activeP1 ? player1.name : player2.name}
                </span>
                <span className="text-[10px] font-bold text-slate-400 bg-slate-500/10 px-2 py-0.5 rounded-md uppercase font-mono">
                  Tour {currentMatch.turns.length + 1}
                </span>
              </div>

              <form onSubmit={handleAddTurnSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Mot joué :</label>
                    <input
                      type="text"
                      value={word}
                      onChange={(e) => setWord(e.target.value)}
                      placeholder="Ex: HEPTAGONES"
                      className="w-full text-sm px-3.5 py-2 rounded-xl border bg-slate-500/5 focus:outline-hidden focus:ring-2 focus:ring-orange-500/50 border-slate-250 dark:border-slate-800 uppercase"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-400">Score calculé :</label>
                    <input
                      type="number"
                      required
                      value={scoreInput}
                      onChange={(e) => setScoreInput(e.target.value)}
                      placeholder="Ex: 34"
                      className="w-full text-sm px-3.5 py-2 rounded-xl border bg-slate-500/5 focus:outline-hidden focus:ring-2 focus:ring-orange-500/50 border-slate-250 dark:border-slate-800"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <label className="relative flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-350 bg-slate-500/5 p-2 rounded-xl hover:bg-slate-500/10 border border-slate-200 dark:border-slate-850 select-none">
                    <input
                      type="checkbox"
                      checked={isScrabble}
                      onChange={(e) => setIsScrabble(e.target.checked)}
                      className="form-checkbox h-4 w-4 text-amber-500 rounded border-slate-300 focus:ring-amber-500/50"
                    />
                    Bonus Scrabble Pose Complète (+50 points)
                  </label>
                </div>

                <div className="flex gap-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={!scoreInput}
                    className="flex-1 bg-amber-500 hover:bg-amber-600 font-extrabold text-white py-2.5 px-4 rounded-xl text-sm transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                  >
                    Valider le score !
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowEndModal(true)}
                    className="bg-linear-to-r from-red-500 to-rose-600 hover:from-red-650 hover:to-rose-700 text-white font-black py-2.5 px-4 rounded-xl text-sm transition-all cursor-pointer"
                  >
                    Cloturer & Gbolo ?
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Quick AI Checker */}
          {!isFinished && (
            <div className="rounded-2xl border p-5 bg-card text-card-foreground border-slate-200 dark:border-slate-900 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b pb-2 border-slate-100 dark:border-slate-900/90">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5">
                  <Wand2 className="h-4 w-4 text-orange-500 animate-pulse" />
                  Arbitre IA - Vérification Immédiate (ODS9)
                </span>
                <span className="text-[9px] font-mono text-slate-400 bg-orange-500/10 px-1.5 py-0.5 rounded text-orange-400 uppercase">
                  Sous Clé Gemini
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={verifyWord}
                  onChange={(e) => setVerifyWord(e.target.value)}
                  placeholder="Écrire mot controversé..."
                  className="flex-1 text-sm px-3.5 py-2.5 rounded-xl border bg-slate-500/5 focus:outline-hidden focus:ring-2 focus:ring-orange-500/50 border-slate-250 dark:border-slate-800 uppercase"
                />
                <button
                  type="button"
                  onClick={handleVerifyWord}
                  disabled={isVerifying || !verifyWord.trim()}
                  className="bg-orange-500 hover:bg-orange-600 text-white text-xs font-extrabold px-4 rounded-xl transition-all disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1.5 cursor-pointer"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" /> Arbitrage...
                    </>
                  ) : (
                    "Juger !"
                  )}
                </button>
              </div>

              {verificationResult && (
                <div className={`p-4 rounded-xl border text-xs space-y-2 leading-relaxed ${
                  verificationResult.valid
                    ? "bg-emerald-500/10 border-emerald-500/20 text-slate-300"
                    : "bg-rose-500/10 border-rose-500/20 text-slate-300"
                }`}>
                  <div className="flex items-center justify-between">
                    <span className={`font-black font-mono px-2 py-0.5 rounded text-[10px] uppercase ${
                      verificationResult.valid ? "bg-emerald-500 text-slate-950" : "bg-rose-500 text-slate-950"
                    }`}>
                      {verificationResult.valid ? "MOT VALIDE (ODS9)" : "MOT REJETÉ (MOCK / ARBITRAGE)"}
                    </span>
                    <span className="font-mono text-[10px] font-bold text-slate-400">Points estimés: {verificationResult.pointsEstimate} pts</span>
                  </div>

                  <p><strong className="text-slate-100">Définition :</strong> {verificationResult.definition}</p>
                  
                  {verificationResult.funnyComment && (
                    <p className="border-t pt-1.5 border-dashed border-slate-800 italic text-[11px] text-amber-500">
                      💬 Arbitre: {verificationResult.funnyComment}
                    </p>
                  )}
                  
                  {verificationResult.valid && (
                    <button
                      type="button"
                      onClick={() => {
                        setWord(verifyWord.toUpperCase());
                        setScoreInput(verificationResult.pointsEstimate.toString());
                      }}
                      className="text-[10px] font-bold text-orange-400 hover:underline mt-1 block"
                    >
                      Transférer vers le score du tour ↑
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* AI Suggestions Box (Chevalet Helper) */}
          {!isFinished && (
            <div className="rounded-2xl border p-5 bg-card text-card-foreground border-slate-200 dark:border-slate-900 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b pb-2 border-slate-100 dark:border-slate-900">
                <span className="text-xs font-black uppercase tracking-wider text-slate-500 font-mono flex items-center gap-1.5">
                  <Wand2 className="h-4 w-4 text-emerald-500 animate-pulse" />
                  Suggestions Chevalet d'Entraînement AI
                </span>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] text-slate-450">Saisissez vos 7 lettres pour trouver des opportunités fantastiques :</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={rackInput}
                    onChange={(e) => setRackInput(e.target.value)}
                    placeholder="Ex: AEIKLNR"
                    className="flex-1 text-sm px-3.5 py-2.5 rounded-xl border bg-slate-500/5 focus:outline-hidden focus:ring-2 focus:ring-orange-500/50 border-slate-250 dark:border-slate-800 uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleSuggestRack}
                    disabled={isSuggesting || !rackInput.trim()}
                    className="bg-slate-900 text-white dark:bg-emerald-500 dark:hover:bg-emerald-600 dark:text-slate-950 text-xs font-bold px-4 rounded-xl transition-all disabled:opacity-30 disabled:pointer-events-none flex items-center gap-1 cursor-pointer"
                  >
                    {isSuggesting ? (
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      "Calculer !"
                    )}
                  </button>
                </div>
              </div>

              {suggestions.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1 pt-1">
                  {suggestions.map((s, idx) => (
                    <div key={idx} className="p-2.5 rounded-xl bg-slate-500/5 border border-slate-200 dark:border-slate-850 space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-xs text-emerald-400 font-mono">{s.word}</span>
                        <span className="text-[10px] font-bold text-slate-400 font-mono">+{s.score} pts</span>
                      </div>
                      <p className="text-[10px] text-slate-400 leading-tight truncate" title={s.definition}>
                        {s.definition}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Right Column: Complete Play Logs Ledger */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between border-b pb-2 border-slate-100 dark:border-slate-900/90">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-500 font-mono">
              Registre des Tours ({currentMatch.turns.length})
            </h2>
            {currentMatch.turns.length > 0 && !isFinished && (
              <button
                onClick={undoTurn}
                className="text-xs font-bold text-slate-400 hover:text-slate-250 cursor-pointer flex items-center gap-1"
              >
                <Undo className="h-3.5 w-3.5" /> Annuler Saisie
              </button>
            )}
          </div>

          <div className="rounded-2xl border p-4 bg-card text-card-foreground border-slate-200 dark:border-slate-900 shadow-xs space-y-3">
            {currentMatch.turns.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-500 space-y-1">
                <AlertOctagon className="h-6 w-6 mx-auto text-slate-600" />
                <p>Aucun tour enregistré pour ce duel.</p>
                <p className="text-[10px] text-slate-600">Saisissez le premier mot ci-contre pour démarrer le tableau.</p>
              </div>
            ) : (
              <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                {currentMatch.turns.slice().reverse().map((t, idx, arr) => {
                  const absoluteIndex = arr.length - indexPlay(idx, arr.length);
                  const isVoid = t.isInvalid;
                  return (
                    <div
                      key={t.id}
                      className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${
                        isVoid
                          ? "bg-rose-500/5 border-rose-500/10 text-slate-500 line-through"
                          : t.playerId === currentMatch.player1Id
                          ? "bg-amber-500/5 border-amber-500/10 text-slate-300"
                          : "bg-orange-500/5 border-orange-500/10 text-slate-300"
                      }`}
                    >
                      <div className="space-y-1 max-w-[70%]">
                        <div className="flex items-center gap-1.5 font-semibold">
                          <span className="font-mono text-[9px] text-slate-450 bg-slate-300 dark:bg-slate-800 text-slate-700 dark:text-slate-200 h-4.5 w-4.5 rounded-sm flex items-center justify-center">
                            {absoluteIndex}
                          </span>
                          <span className="text-slate-800 dark:text-slate-100 font-bold truncate">
                            {t.playerName}
                          </span>
                        </div>
                        <p className="font-mono text-xs font-black tracking-wider text-slate-800 dark:text-slate-200">
                          {t.word} {t.isSpecial && <span className="text-[9px] text-amber-500 font-bold">★ SCRABBLE</span>}
                        </p>
                      </div>

                      <div className="text-right space-y-1.5">
                        <p className="font-mono font-black text-slate-800 dark:text-slate-50">
                          {isVoid ? "0 pt" : `+${t.score} pts`}
                        </p>
                        
                        {!isFinished && !isVoid && (
                          <button
                            onClick={() => invalidateTurn(t.id)}
                            className="text-[9px] font-bold text-rose-400 hover:underline hover:text-rose-350 cursor-pointer block text-right w-full"
                          >
                            Contester (Faux Mot)
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* CLOTURE MODAL CONTROL */}
      {showEndModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 text-white rounded-3xl p-6 space-y-4 shadow-2xl animate-scale-up">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <AlertTriangle className="h-5.5 w-5.5 text-rose-500" />
              <h3 className="font-black text-base tracking-tight font-display">
                Clôture officielle de la Table d'Arbitrage !
              </h3>
            </div>

            <div className="space-y-3.5">
              <p className="text-xs text-slate-400">
                Vous vous apprêtez à déclarer la fin du jeu. L'algorithme classera automatiquement la partie comme <strong className="text-rose-400">Gbolo</strong> s'il y a plus de 80 points d'écart ({scoreDiff} points constatés).
              </p>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Commentaire personnalisé de l'Arbitre :</label>
                <textarea
                  value={customComment}
                  onChange={(e) => setCustomComment(e.target.value)}
                  placeholder="Ex: Koffi Konan a humilié le cadet sur un coup parfait de 'QUETSCHE'..."
                  rows={3}
                  className="w-full text-xs px-3 py-2.5 rounded-xl border bg-slate-950 text-slate-200 border-slate-800 focus:outline-hidden focus:ring-1 focus:ring-orange-500"
                />
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={handleEndMatchConfirm}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer"
              >
                Valider Clôture
              </button>
              <button
                type="button"
                onClick={() => setShowEndModal(false)}
                className="flex-1 bg-slate-800 hover:bg-slate-755 text-slate-300 font-bold py-2.5 rounded-xl text-xs transition-all cursor-pointer"
              >
                Retourner
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

// Simple lookup index play mapping helper
function indexPlay(idx: number, len: number): number {
  return len - idx;
}
