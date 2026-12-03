"use client";

/** Who is holding the lamp in this browser: unknown (checking), a guest, or signed in. */

import { create } from "zustand";
import { api, type ProfileView } from "@/lib/client/social";
import { supabaseBrowser } from "@/lib/supabase/browser";

interface ViewerState {
  status: "unknown" | "guest" | "signed";
  profile: ProfileView | null;
  dialog: boolean;
  refresh: () => Promise<void>;
  setProfile: (p: ProfileView) => void;
  signOut: () => Promise<void>;
  openLamp: (v: boolean) => void;
}

export const useViewer = create<ViewerState>()((set) => ({
  status: "unknown",
  profile: null,
  dialog: false,
  refresh: async () => {
    try {
      const { profile } = await api<{ profile: ProfileView | null }>("/api/me");
      set({ status: profile ? "signed" : "guest", profile });
    } catch {
      set({ status: "guest", profile: null });
    }
  },
  setProfile: (profile) => set({ profile, status: "signed" }),
  signOut: async () => {
    await supabaseBrowser().auth.signOut();
    set({ status: "guest", profile: null });
  },
  openLamp: (v) => set({ dialog: v }),
}));
