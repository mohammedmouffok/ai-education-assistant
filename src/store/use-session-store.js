import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Holds the student's info from the start form.
// Saved in sessionStorage so a page refresh keeps the current session.
export const useSessionStore = create(
  persist(
    (set) => ({
      profile: null, // { firstName, lastName, age, module, sessionCode }
      setProfile: (profile) => set({ profile }),
      clearProfile: () => set({ profile: null }),
    }),
    {
      name: "learnwise-session",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
