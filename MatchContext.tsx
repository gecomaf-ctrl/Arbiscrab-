/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useEffect, useState } from "react";

export type PlayerRank = "Gbolomaster" | "Maître" | "Craque" | "Apprenti" | "Gbolologue";

export interface Player {
  id: string;
  name: string;
  nickname: string;
  rank: PlayerRank;
  wins: number;
  losses: number;
  gbolosInflicted: number;
  gbolosSuffered: number;
  highScore: number;
  joinedAt: string;
}

export interface Turn {
  id: string;
  playerId: string;
  playerName: string;
  word: string;
  score: number;
  timestamp: string;
  isSpecial?: boolean; // e.g. Scrabble (7-letter bonus)
  isInvalid?: boolean; // Challenge failed, turn voided
}

export interface MatchState {
  player1Id: string;
  player2Id: string;
  player1Score: number;
  player2Score: number;
  turns: Turn[];
  activePlayerId: string;
  timeRemaining1: number; // in seconds
  timeRemaining2: number; // in seconds
  status: "setup" | "active" | "paused" | "finished";
  startedAt: string | null;
}

export interface GboloRecord {
  id: string;
  winnerName: string;
  loserName: string;
  winnerScore: number;
  loserScore: number;
  difference: number;
  keyWord: string;
  comment: string;
  date: string;
}

interface MatchContextType {
  players: Player[];
  queue: string[]; // Player IDs in waiting queue
  currentMatch: MatchState;
  gboloHistory: GboloRecord[];
  rotationMode: "montante" | "amicale" | "libre";
  activeGboloAlert: GboloRecord | null;
  triggerGboloAlert: (alert: GboloRecord | null) => void;
  addPlayer: (name: string, nickname: string, rank?: PlayerRank) => Player;
  updatePlayer: (id: string, updates: Partial<Player>) => void;
  deletePlayer: (id: string) => void;
  addToQueue: (playerId: string) => void;
  removeFromQueue: (playerId: string) => void;
  reorderQueue: (startIndex: number, endIndex: number) => void;
  clearQueue: () => void;
  setRotationMode: (mode: "montante" | "amicale" | "libre") => void;
  setupMatch: (p1Id: string, p2Id: string) => void;
  startMatch: () => void;
  pauseMatch: () => void;
  addTurn: (playerId: string, word: string, score: number, isSpecial?: boolean) => void;
  invalidateTurn: (turnId: string) => void;
  undoTurn: () => void;
  endMatch: (customComment?: string) => void;
  resetCurrentMatch: () => void;
  triggerManualGbolo: (winnerName: string, loserName: string, winnerScore: number, loserScore: number, word: string, comment: string) => void;
}

const MatchContext = createContext<MatchContextType | undefined>(undefined);

// Default list of funny colorful West African Scrabble players to seed the app
const DEFAULT_PLAYERS: Player[] = [
  {
    id: "p1",
    name: "Mamari du Club",
    nickname: "Le Gbolophobe",
    rank: "Craque",
    wins: 14,
    losses: 8,
    gbolosInflicted: 4,
    gbolosSuffered: 1,
    highScore: 489,
    joinedAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "p2",
    name: "Koffi l'Ancien",
    nickname: "Dictionnaire Ambulant",
    rank: "Maître",
    wins: 19,
    losses: 6,
    gbolosInflicted: 6,
    gbolosSuffered: 0,
    highScore: 562,
    joinedAt: new Date(Date.now() - 40 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "p3",
    name: "Awa la Gauchère",
    nickname: "L'As du Scrabble",
    rank: "Gbolomaster",
    wins: 22,
    losses: 4,
    gbolosInflicted: 9,
    gbolosSuffered: 0,
    highScore: 612,
    joinedAt: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "p4",
    name: "Bamba de Treich",
    nickname: "Gbolologue Officiel",
    rank: "Gbolologue",
    wins: 5,
    losses: 21,
    gbolosInflicted: 0,
    gbolosSuffered: 11,
    highScore: 310,
    joinedAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "p5",
    name: "Cyrille l'Arbitre",
    nickname: "Sniper d'ODS9",
    rank: "Craque",
    wins: 10,
    losses: 9,
    gbolosInflicted: 2,
    gbolosSuffered: 2,
    highScore: 445,
    joinedAt: new Date(Date.now() - 5 * 24 * 3600 * 1000).toISOString(),
  }
];

// Default Gbolo history
const DEFAULT_GBOLOS: GboloRecord[] = [
  {
    id: "g1",
    winnerName: "Awa la Gauchère",
    loserName: "Bamba de Treich",
    winnerScore: 495,
    loserScore: 210,
    difference: 285,
    keyWord: "KOUBBAH",
    comment: "Bamba de Treich a été totalement gbolotisé sur un KOUBBAH placé en triple ! L'ancien a dû boire un grand verre d'eau sous les rires des arbitres.",
    date: new Date(Date.now() - 2 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: "g2",
    winnerName: "Koffi l'Ancien",
    loserName: "Mamari du Club",
    winnerScore: 480,
    loserScore: 350,
    difference: 130,
    keyWord: "YASSANDE",
    comment: "Mamari a bravé Koffi avec acharnement mais s'est fait gifler sur un scramble parfait. Un gbolo sans appel !",
    date: new Date(Date.now() - 4 * 24 * 3600 * 1000).toISOString(),
  }
];

const DEFAULT_MATCH: MatchState = {
  player1Id: "",
  player2Id: "",
  player1Score: 0,
  player2Score: 0,
  turns: [],
  activePlayerId: "",
  timeRemaining1: 900, // 15 mins default
  timeRemaining2: 900,
  status: "setup",
  startedAt: null,
};

export function MatchProvider({ children }: { children: React.ReactNode }) {
  const [players, setPlayers] = useState<Player[]>(() => {
    const saved = localStorage.getItem("scrabble-players");
    return saved ? JSON.parse(saved) : DEFAULT_PLAYERS;
  });

  const [queue, setQueue] = useState<string[]>(() => {
    const saved = localStorage.getItem("scrabble-queue");
    return saved ? JSON.parse(saved) : ["p1", "p2", "p3", "p4", "p5"];
  });

  const [currentMatch, setCurrentMatch] = useState<MatchState>(() => {
    const saved = localStorage.getItem("scrabble-match");
    return saved ? JSON.parse(saved) : DEFAULT_MATCH;
  });

  const [gboloHistory, setGboloHistory] = useState<GboloRecord[]>(() => {
    const saved = localStorage.getItem("scrabble-gbolos");
    return saved ? JSON.parse(saved) : DEFAULT_GBOLOS;
  });

  const [rotationMode, setRotationModeState] = useState<"montante" | "amicale" | "libre">(() => {
    const saved = localStorage.getItem("scrabble-rotation-mode");
    return (saved as any) || "montante";
  });

  const [activeGboloAlert, setActiveGboloAlert] = useState<GboloRecord | null>(null);

  useEffect(() => {
    localStorage.setItem("scrabble-players", JSON.stringify(players));
  }, [players]);

  useEffect(() => {
    localStorage.setItem("scrabble-queue", JSON.stringify(queue));
  }, [queue]);

  useEffect(() => {
    localStorage.setItem("scrabble-match", JSON.stringify(currentMatch));
  }, [currentMatch]);

  useEffect(() => {
    localStorage.setItem("scrabble-gbolos", JSON.stringify(gboloHistory));
  }, [gboloHistory]);

  // Match timers logic
  useEffect(() => {
    if (currentMatch.status !== "active") return;

    const interval = setInterval(() => {
      setCurrentMatch((prev) => {
        if (prev.status !== "active") return prev;
        if (prev.activePlayerId === prev.player1Id) {
          const newTime = Math.max(0, prev.timeRemaining1 - 1);
          return { ...prev, timeRemaining1: newTime };
        } else if (prev.activePlayerId === prev.player2Id) {
          const newTime = Math.max(0, prev.timeRemaining2 - 1);
          return { ...prev, timeRemaining2: newTime };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentMatch.status, currentMatch.activePlayerId, currentMatch.player1Id, currentMatch.player2Id]);

  const addPlayer = (name: string, nickname: string, rank: PlayerRank = "Apprenti") => {
    const newPlayer: Player = {
      id: "p_" + Date.now(),
      name,
      nickname,
      rank,
      wins: 0,
      losses: 0,
      gbolosInflicted: 0,
      gbolosSuffered: 0,
      highScore: 0,
      joinedAt: new Date().toISOString(),
    };
    setPlayers((prev) => [...prev, newPlayer]);
    setQueue((prev) => [...prev, newPlayer.id]);
    return newPlayer;
  };

  const updatePlayer = (id: string, updates: Partial<Player>) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const deletePlayer = (id: string) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id));
    setQueue((prev) => prev.filter((qId) => qId !== id));
    if (currentMatch.player1Id === id || currentMatch.player2Id === id) {
      resetCurrentMatch();
    }
  };

  const addToQueue = (playerId: string) => {
    if (!queue.includes(playerId)) {
      setQueue((prev) => [...prev, playerId]);
    }
  };

  const removeFromQueue = (playerId: string) => {
    setQueue((prev) => prev.filter((id) => id !== playerId));
  };

  const reorderQueue = (startIndex: number, endIndex: number) => {
    const result = Array.from(queue);
    const [removed] = result.splice(startIndex, 1);
    result.splice(endIndex, 0, removed);
    setQueue(result);
  };

  const clearQueue = () => {
    setQueue([]);
  };

  const setRotationMode = (mode: "montante" | "amicale" | "libre") => {
    setRotationModeState(mode);
    localStorage.setItem("scrabble-rotation-mode", mode);
  };

  const setupMatch = (p1Id: string, p2Id: string) => {
    setCurrentMatch({
      player1Id: p1Id,
      player2Id: p2Id,
      player1Score: 0,
      player2Score: 0,
      turns: [],
      activePlayerId: p1Id || "",
      timeRemaining1: 900,
      timeRemaining2: 900,
      status: "setup",
      startedAt: null,
    });
  };

  const startMatch = () => {
    setCurrentMatch((prev) => ({
      ...prev,
      status: "active",
      startedAt: prev.startedAt || new Date().toISOString(),
    }));
  };

  const pauseMatch = () => {
    setCurrentMatch((prev) => ({
      ...prev,
      status: "paused",
    }));
  };

  const addTurn = (playerId: string, word: string, score: number, isSpecial: boolean = false) => {
    const player = players.find(p => p.id === playerId);
    const newTurn: Turn = {
      id: "t_" + Date.now(),
      playerId,
      playerName: player ? player.name : "Inconnu",
      word: word.trim().toUpperCase(),
      score,
      timestamp: new Date().toISOString(),
      isSpecial,
    };

    setCurrentMatch((prev) => {
      const isPlayer1 = playerId === prev.player1Id;
      const newP1Score = isPlayer1 ? prev.player1Score + score : prev.player1Score;
      const newP2Score = isPlayer1 ? prev.player2Score : prev.player2Score + score;
      const nextActiveId = playerId === prev.player1Id ? prev.player2Id : prev.player1Id;

      return {
        ...prev,
        turns: [...prev.turns, newTurn],
        player1Score: newP1Score,
        player2Score: newP2Score,
        activePlayerId: nextActiveId,
      };
    });
  };

  const invalidateTurn = (turnId: string) => {
    setCurrentMatch((prev) => {
      const turn = prev.turns.find(t => t.id === turnId);
      if (!turn) return prev;

      const updatedTurns = prev.turns.map(t => 
        t.id === turnId ? { ...t, isInvalid: true, score: 0 } : t
      );

      // Recompute scores
      let p1 = 0;
      let p2 = 0;
      updatedTurns.forEach(t => {
        if (t.isInvalid) return;
        if (t.playerId === prev.player1Id) p1 += t.score;
        else p2 += t.score;
      });

      return {
        ...prev,
        turns: updatedTurns,
        player1Score: p1,
        player2Score: p2,
      };
    });
  };

  const undoTurn = () => {
    setCurrentMatch((prev) => {
      if (prev.turns.length === 0) return prev;
      const turnsCopy = [...prev.turns];
      const undoneTurn = turnsCopy.pop();
      if (!undoneTurn) return prev;

      // Recalculate scores
      let p1 = 0;
      let p2 = 0;
      turnsCopy.forEach(t => {
        if (t.isInvalid) return;
        if (t.playerId === prev.player1Id) p1 += t.score;
        else p2 += t.score;
      });

      // Active player changes back
      const nextActiveId = undoneTurn.playerId;

      return {
        ...prev,
        turns: turnsCopy,
        player1Score: p1,
        player2Score: p2,
        activePlayerId: nextActiveId,
      };
    });
  };

  const endMatch = (customComment?: string) => {
    if (currentMatch.status !== "active" && currentMatch.status !== "paused") return;

    const p1 = players.find((p) => p.id === currentMatch.player1Id);
    const p2 = players.find((p) => p.id === currentMatch.player2Id);

    if (!p1 || !p2) return;

    const score1 = currentMatch.player1Score;
    const score2 = currentMatch.player2Score;
    const diff = Math.abs(score1 - score2);

    const winner = score1 > score2 ? p1 : p2;
    const loser = score1 > score2 ? p2 : p1;
    const winnerScore = score1 > score2 ? score1 : score2;
    const loserScore = score1 > score2 ? score2 : score1;

    // Gbolo Threshold is usually a difference of 80 points or more in quick duels
    const isGbolo = diff >= 80;

    // Default commentaries if none is provided
    let comment = customComment || "";
    if (!comment) {
      if (isGbolo) {
        const reactions = [
          `Une fessée mémorable de ${winner.name} face à ${loser.name} avec un écart cuisant de ${diff} points !`,
          `${loser.name} a bu le gbolo amer aujourd'hui sur la table d'arbitrage de l'Arena.`,
          `Une gbolotisation en règle sous le regard imperturbable du public ! ${winner.name} était injouable.`,
          `Choc thermique total ! ${loser.name} s'est fait mystifier par le jeu tranchant de ${winner.name}.`
        ];
        comment = reactions[Math.floor(Math.random() * reactions.length)];
      } else {
        comment = `Victoire disputée de ${winner.name} contre ${loser.name} (${score1} à ${score2}). Un duel serré de haute voltige !`;
      }
    }

    // Identify final word that was played or default
    const lastPart = currentMatch.turns.filter(t => t.playerId === winner.id && !t.isInvalid).pop();
    const keyWord = lastPart ? lastPart.word : "SCORE";

    const newGbolo: GboloRecord = {
      id: "gb_" + Date.now(),
      winnerName: winner.name,
      loserName: loser.name,
      winnerScore,
      loserScore,
      difference: diff,
      keyWord,
      comment,
      date: new Date().toISOString(),
    };

    // Update profiles
    setPlayers((prev) =>
      prev.map((p) => {
        if (p.id === winner.id) {
          return {
            ...p,
            wins: p.wins + 1,
            gbolosInflicted: p.gbolosInflicted + (isGbolo ? 1 : 0),
            highScore: Math.max(p.highScore, winnerScore),
            rank: (p.wins + 1 >= 15) ? "Maître" : (p.wins + 1 >= 8) ? "Craque" : p.rank === "Gbolologue" ? "Apprenti" : p.rank,
          };
        }
        if (p.id === loser.id) {
          return {
            ...p,
            losses: p.losses + 1,
            gbolosSuffered: p.gbolosSuffered + (isGbolo ? 1 : 0),
            highScore: Math.max(p.highScore, loserScore),
            rank: (p.losses + 1 >= 15 && p.gbolosSuffered + (isGbolo ? 1 : 0) >= 8) ? "Gbolologue" : p.rank === "Gbolomaster" ? "Craque" : p.rank,
          };
        }
        return p;
      })
    );

    // Save output to history (especially if Gbolo)
    setGboloHistory((prev) => [newGbolo, ...prev]);

    // Handle rotation queue
    if (rotationMode === "montante") {
      // Montante-descendante logic:
      // Winner stays as Player 1 (or Player 2 depending on setup).
      // Loser goes to bottom of priority queue.
      // Next player in line comes automatically!
      setQueue((prevQueue) => {
        // Filter out both current players from waitlist if they are there,
        // then put the loser at the end of queue.
        const cleanQueue = prevQueue.filter((id) => id !== winner.id && id !== loser.id);
        return [...cleanQueue, loser.id];
      });
    }

    // Trigger visual full-screen notification of the Gbolo
    if (isGbolo) {
      setActiveGboloAlert(newGbolo);
    }

    // Finish State
    setCurrentMatch((prev) => ({
      ...prev,
      status: "finished",
    }));
  };

  const triggerManualGbolo = (winnerName: string, loserName: string, winnerScore: number, loserScore: number, word: string, comment: string) => {
    const diff = Math.abs(winnerScore - loserScore);
    const newGbolo: GboloRecord = {
      id: "gb_man_" + Date.now(),
      winnerName,
      loserName,
      winnerScore,
      loserScore,
      difference: diff,
      keyWord: word.trim().toUpperCase() || "MANUEL",
      comment,
      date: new Date().toISOString(),
    };
    setGboloHistory((prev) => [newGbolo, ...prev]);
    setActiveGboloAlert(newGbolo);
  };

  const triggerGboloAlert = (alert: GboloRecord | null) => {
    setActiveGboloAlert(alert);
  };

  const resetCurrentMatch = () => {
    setCurrentMatch(DEFAULT_MATCH);
  };

  return (
    <MatchContext.Provider
      value={{
        players,
        queue,
        currentMatch,
        gboloHistory,
        rotationMode,
        activeGboloAlert,
        triggerGboloAlert,
        addPlayer,
        updatePlayer,
        deletePlayer,
        addToQueue,
        removeFromQueue,
        reorderQueue,
        clearQueue,
        setRotationMode,
        setupMatch,
        startMatch,
        pauseMatch,
        addTurn,
        invalidateTurn,
        undoTurn,
        endMatch,
        resetCurrentMatch,
        triggerManualGbolo,
      }}
    >
      {children}
    </MatchContext.Provider>
  );
}

export function useMatch() {
  const context = useContext(MatchContext);
  if (!context) {
    throw new Error("useMatch must be used within a MatchProvider");
  }
  return context;
}
