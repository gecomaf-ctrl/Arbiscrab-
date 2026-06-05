/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ThemeProvider, useTheme } from "./context/ThemeContext";
import { MatchProvider, useMatch } from "./context/MatchContext";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import { Sparkles, Home as HomeIcon, Trophy, RotateCw, BarChart3, AlertTriangle, ShieldAlert, Award, Volume2, X } from "lucide-react";
import ThemeToggle from "./components/ThemeToggle";
import Home from "./pages/Home";
import SetupRotation from "./pages/SetupRotation";
import Match from "./pages/Match";
import HistoriqueGbolo from "./pages/HistoriqueGbolo";

function Shell() {
  const { theme } = useTheme();
  const { activeGboloAlert, triggerGboloAlert } = useMatch();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 pb-20 sm:pb-0 ${
      theme === "dark" ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"
    }`}>
      {/* Universal Header */}
      <header className={`sticky top-0 z-40 border-b backdrop-blur-md transition-all ${
        theme === "dark" 
          ? "bg-slate-950/80 border-slate-900/90" 
          : "bg-white/80 border-slate-200/90"
      }`}>
        <div className="max-w-6xl w-full mx-auto px-4 h-16 flex items-center justify-between">
          <Link id="brand-logo" to="/" className="flex items-center gap-2.5 hover:opacity-90 transition-opacity animate-fade-in">
            <Sparkles className="h-5.5 w-5.5 text-amber-500" />
            <span className="font-bold font-display text-lg tracking-tight">Scrabble Arena</span>
          </Link>

          {/* Quick Header Nav Links */}
          <nav className="hidden sm:flex items-center gap-1">
            <Link
              id="nav-home"
              to="/"
              className={`px-3 py-1.5 text-xs font-semibold font-display rounded-lg transition-all flex items-center gap-1.5 ${
                isActive("/")
                  ? theme === "dark"
                    ? "bg-amber-500/15 text-amber-400 border border-amber-500/20"
                    : "bg-amber-100/70 text-amber-800 border border-amber-200"
                  : theme === "dark"
                    ? "border border-transparent text-slate-400 hover:text-white hover:bg-slate-900"
                    : "border border-transparent text-slate-600 hover:text-slate-950 hover:bg-slate-100"
              }`}
            >
              <HomeIcon className="h-3.5 w-3.5" /> Accueil
            </Link>
            <Link
              id="nav-players"
              to="/gestion-joueurs"
              className={`px-3 py-1.5 text-xs font-semibold font-display rounded-lg transition-all flex items-center gap-1.5 ${
                isActive("/gestion-joueurs") || isActive("/setup-rotation")
                  ? theme === "dark"
                    ? "bg-orange-500/15 text-orange-400 border border-orange-500/20"
                    : "bg-orange-100/70 text-orange-850 border border-orange-200"
                  : theme === "dark"
                    ? "border border-transparent text-slate-400 hover:text-white hover:bg-slate-900"
                    : "border border-transparent text-slate-600 hover:text-slate-950 hover:bg-slate-100"
              }`}
            >
              <RotateCw className="h-3.5 w-3.5" /> Joueurs ⚔️
            </Link>
            <Link
              id="nav-match"
              to="/match"
              className={`px-3 py-1.5 text-xs font-semibold font-display rounded-lg transition-all flex items-center gap-1.5 ${
                isActive("/match")
                  ? theme === "dark"
                    ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                    : "bg-emerald-100/70 text-emerald-800 border border-emerald-200"
                  : theme === "dark"
                    ? "border border-transparent text-slate-400 hover:text-white hover:bg-slate-900"
                    : "border border-transparent text-slate-600 hover:text-slate-950 hover:bg-slate-100"
              }`}
            >
              <Trophy className="h-3.5 w-3.5" /> Match
            </Link>
            <Link
              id="nav-pantheon"
              to="/historique-gbolo"
              className={`px-3 py-1.5 text-xs font-semibold font-display rounded-lg transition-all flex items-center gap-1.5 ${
                isActive("/historique-gbolo")
                  ? theme === "dark"
                    ? "bg-rose-500/15 text-rose-400 border border-rose-500/20"
                    : "bg-rose-100/70 text-rose-800 border border-rose-200"
                  : theme === "dark"
                    ? "border border-transparent text-slate-400 hover:text-white hover:bg-slate-900"
                    : "border border-transparent text-slate-600 hover:text-slate-950 hover:bg-slate-100"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" /> Pandémonium
            </Link>
          </nav>

          {/* Action toggle placeholder */}
          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content Arena */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-6 flex flex-col justify-start">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/setup-rotation" element={<SetupRotation />} />
          <Route path="/gestion-joueurs" element={<SetupRotation />} />
          <Route path="/historique-gbolo" element={<HistoriqueGbolo />} />
          <Route path="/match" element={<Match />} />
        </Routes>
      </main>

      {/* Universal Bottom Bar Navigation for Native PWA feel on Mobile */}
      <div className={`sm:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-lg px-4 py-2 transition-all flex justify-around items-center ${
        theme === "dark"
          ? "bg-slate-950/90 border-slate-900"
          : "bg-white/90 border-slate-200/80 shadow-2xl"
      }`}>
        <Link
          id="mobile-nav-home"
          to="/"
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
            isActive("/")
              ? "text-amber-500"
              : "text-slate-400"
          }`}
        >
          <HomeIcon className="h-5 w-5" />
          <span className="text-[10px] font-bold font-display uppercase tracking-wider">Accueil</span>
        </Link>
        <Link
          id="mobile-nav-players"
          to="/gestion-joueurs"
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
            isActive("/gestion-joueurs") || isActive("/setup-rotation")
              ? "text-orange-500"
              : "text-slate-400"
          }`}
        >
          <RotateCw className="h-5 w-5" />
          <span className="text-[10px] font-bold font-display uppercase tracking-wider font-semibold">Joueurs</span>
        </Link>
        <Link
          id="mobile-nav-match"
          to="/match"
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
            isActive("/match")
              ? "text-emerald-500"
              : "text-slate-400"
          }`}
        >
          <Trophy className="h-5 w-5" />
          <span className="text-[10px] font-bold font-display uppercase tracking-wider">Match</span>
        </Link>
        <Link
          id="mobile-nav-pantheon"
          to="/historique-gbolo"
          className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl transition-all ${
            isActive("/historique-gbolo")
              ? "text-rose-500"
              : "text-slate-400"
          }`}
        >
          <BarChart3 className="h-5 w-5" />
          <span className="text-[10px] font-bold font-display uppercase tracking-wider">Gbolos</span>
        </Link>
      </div>

      {/* Universal Footer */}
      <footer className={`border-t py-4 text-center text-[10px] sm:text-xs font-mono transition-colors ${
        theme === "dark" ? "border-slate-900 text-slate-800" : "border-slate-200 text-slate-400"
      }`}>
        Scrabble Arena • Console d'Arbitrage Officielle de Club ⚔️
      </footer>

      {/* FULL SCREEN GBOLO CELEBRATION DISASTER OVERLAY */}
      {activeGboloAlert && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/95 p-4 md:p-6 backdrop-blur-md animate-fade-in select-none">
          <div className="max-w-lg w-full bg-linear-to-b from-red-950 to-slate-950 border border-red-500/30 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl relative text-center text-white overflow-hidden">
            
            {/* Pulsating background circle lights */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-red-650/10 rounded-full blur-3xl pointer-events-none"></div>

            <button
              onClick={() => triggerGboloAlert(null)}
              className="absolute right-4 top-4 p-2 bg-white/5 hover:bg-white/10 text-slate-300 rounded-full cursor-pointer"
            >
              <X className="h-4.5 w-4.5" />
            </button>

            {/* Title Alert Header */}
            <div className="space-y-2">
              <div className="flex items-center justify-center gap-2.5 text-red-500">
                <ShieldAlert className="h-10 w-10 animate-pulse text-red-400" />
              </div>
              <h2 className="text-xl md:text-3xl font-black tracking-widest text-[#ef4444] font-display uppercase leading-none">
                🚨 GBOLO SIGNALÉ 🚨
              </h2>
              <p className="text-[10px] font-mono tracking-widest text-slate-500 uppercase">
                Alerte Tempête sur les Tables d'Arbitrage d'Abidjan
              </p>
            </div>

            {/* Versus Cards in Crisis Mode */}
            <div className="bg-slate-900/40 border border-red-500/10 p-5 rounded-3xl space-y-4">
              <div className="flex items-center justify-between text-xs font-mono text-slate-400">
                <span>{activeGboloAlert.winnerName} (Kraque)</span>
                <span className="text-red-400 font-bold font-mono">+{activeGboloAlert.difference} POINTS</span>
                <span>{activeGboloAlert.loserName} (Gbolotisé)</span>
              </div>

              <div className="flex items-center justify-around font-mono">
                <div>
                  <span className="text-3xl font-black text-emerald-400">{activeGboloAlert.winnerScore}</span>
                  <p className="text-[8px] text-slate-500 uppercase font-mono">VAINQUEUR</p>
                </div>
                
                <div className="text-rose-500 font-bold text-xs p-1 px-3.5 bg-rose-500/10 border border-rose-500/15 rounded-full uppercase animate-bounce">
                  FESSÉE !
                </div>

                <div>
                  <span className="text-3xl font-black text-rose-500">{activeGboloAlert.loserScore}</span>
                  <p className="text-[8px] text-slate-500 uppercase font-mono">VICTIME</p>
                </div>
              </div>

              <div className="pt-2">
                <span className="text-[10px] text-slate-450 uppercase font-mono block">MOT FATAL POSE PAR L'AGRESSEUR :</span>
                <span className="text-lg font-black font-mono tracking-wider text-amber-400 bg-amber-500/10 px-3 py-1 rounded-md inline-block mt-1">
                  {activeGboloAlert.keyWord}
                </span>
              </div>
            </div>

            {/* Commentary Box with high-vibe Ivory Slangs */}
            <div className="space-y-1 text-xs text-slate-300 italic font-mono bg-red-500/5 max-w-sm mx-auto p-4 rounded-2xl border border-red-500/10 leading-relaxed relative">
              <span className="text-[8px] font-black uppercase text-rose-500 tracking-wider">L'Arbitre Dit :</span>
              <p className="text-[11px] leading-relaxed mt-1">
                "{activeGboloAlert.comment}"
              </p>
            </div>

            <div>
              <button
                onClick={() => triggerGboloAlert(null)}
                className="bg-linear-to-r from-red-650 to-orange-650 hover:from-red-600 hover:to-orange-650 text-white font-extrabold text-xs tracking-wider uppercase px-6 py-3 rounded-xl transition-all shadow-lg shadow-red-500/10 cursor-pointer"
              >
                Wara ! Le dictionnaire est brisé !
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MatchProvider>
        <BrowserRouter>
          <Shell />
        </BrowserRouter>
      </MatchProvider>
    </ThemeProvider>
  );
}
