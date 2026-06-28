import { create } from 'zustand';
import type { ActiveSession, SetLog, RPE } from '../types';

interface SetLogEntry {
  exercise_id: string;
  set_index: number;
  reps?: number;
  seconds?: number;
  rpe?: RPE;
}

interface SessionState {
  activeSession: ActiveSession | null;
  currentBlockIndex: number;
  currentSetIndex: number;
  logs: SetLogEntry[];

  initSession: (session: ActiveSession) => void;
  advanceSet: () => void;
  advanceBlock: () => void;
  addLog: (log: SetLogEntry) => void;
  clearSession: () => void;
  isLastBlock: () => boolean;
  isLastSet: () => boolean;
  getAllLogs: () => Omit<SetLog, 'id'>[];
}

export const useSessionStore = create<SessionState>((set, get) => ({
  activeSession: null,
  currentBlockIndex: 0,
  currentSetIndex: 0,
  logs: [],

  initSession(session) {
    set({
      activeSession: session,
      currentBlockIndex: 0,
      currentSetIndex: 0,
      logs: [],
    });
  },

  advanceSet() {
    const { activeSession, currentBlockIndex, currentSetIndex } = get();
    if (!activeSession) return;

    const block = activeSession.blocks[currentBlockIndex];
    if (!block) return;

    if (currentSetIndex + 1 < block.sets) {
      set({ currentSetIndex: currentSetIndex + 1 });
    }
  },

  advanceBlock() {
    const { currentBlockIndex } = get();
    set({ currentBlockIndex: currentBlockIndex + 1, currentSetIndex: 0 });
  },

  addLog(log) {
    set((state) => ({ logs: [...state.logs, log] }));
  },

  clearSession() {
    set({
      activeSession: null,
      currentBlockIndex: 0,
      currentSetIndex: 0,
      logs: [],
    });
  },

  isLastBlock() {
    const { activeSession, currentBlockIndex } = get();
    if (!activeSession) return false;
    return currentBlockIndex >= activeSession.blocks.length - 1;
  },

  isLastSet() {
    const { activeSession, currentBlockIndex, currentSetIndex } = get();
    if (!activeSession) return false;
    const block = activeSession.blocks[currentBlockIndex];
    if (!block) return false;
    return currentSetIndex >= block.sets - 1;
  },

  getAllLogs() {
    const { activeSession, logs } = get();
    if (!activeSession) return [];
    return logs.map((l, i) => ({
      session_id: activeSession.id,
      exercise_id: l.exercise_id,
      set_index: i,
      reps: l.reps,
      seconds: l.seconds,
      rpe: l.rpe,
    }));
  },
}));
