"use client";

import { create } from "zustand";

interface VoiceLine {
  id: number;
  text: string;
  seconds: number;
}

interface UIState {
  /** True while The Reach owns the screen (chrome and lantern hide). */
  reachActive: boolean;
  voice: VoiceLine | null;
  dialog: null | "beginAgain";
  /** The Rite of Ascent: which step is playing, and whether it is paused. */
  rite: null | { step: number; paused: boolean; startedAt: number };
  setReachActive: (v: boolean) => void;
  say: (text: string, seconds?: number) => void;
  clearVoice: (id: number) => void;
  openDialog: (d: UIState["dialog"]) => void;
  startRite: () => void;
  stopRite: () => void;
  pauseRite: (paused: boolean) => void;
  setRiteStep: (step: number) => void;
}

let nextId = 1;

export const useUI = create<UIState>()((set, get) => ({
  reachActive: false,
  voice: null,
  dialog: null,
  rite: null,
  setReachActive: (v) => set({ reachActive: v }),
  say: (text, seconds = 5) => set({ voice: { id: nextId++, text, seconds } }),
  clearVoice: (id) => {
    if (get().voice?.id === id) set({ voice: null });
  },
  openDialog: (d) => set({ dialog: d }),
  startRite: () => set({ rite: { step: 0, paused: false, startedAt: Date.now() } }),
  stopRite: () => set({ rite: null }),
  pauseRite: (paused) => set((s) => (s.rite ? { rite: { ...s.rite, paused } } : {})),
  setRiteStep: (step) => set((s) => (s.rite ? { rite: { ...s.rite, step } } : {})),
}));
