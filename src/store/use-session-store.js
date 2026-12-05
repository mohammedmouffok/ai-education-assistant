import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Holds the student's session state in sessionStorage so refreshes keep the session.
// Note: Quiz/evaluation sessions (profile.sessionCode) and chat sessions (chatSessionId)
// use separate stores on the backend and are kept strictly separate here.
export const useSessionStore = create(
  persist(
    (set) => ({
      profile: null, // { firstName, lastName, age, module, sessionCode }
      chatSessionId: null, // UUID returned by POST /api/chat
      quizResult: null, // Latest response from POST /api/quiz/submit
      recommendationsData: null, // Latest response from POST /api/recommendations

      setProfile: (profile) =>
        set({
          profile,
          chatSessionId: null,
          quizResult: null,
          recommendationsData: null,
        }),
      setSessionCode: (sessionCode) =>
        set((state) =>
          state.profile
            ? { profile: { ...state.profile, sessionCode } }
            : state
        ),
      setChatSessionId: (chatSessionId) => set({ chatSessionId }),
      setQuizResult: (quizResult) => set({ quizResult }),
      setRecommendationsData: (recommendationsData) => set({ recommendationsData }),
      clearProfile: () =>
        set({
          profile: null,
          chatSessionId: null,
          quizResult: null,
          recommendationsData: null,
        }),
    }),
    {
      name: "learnwise-session",
      storage: createJSONStorage(() => sessionStorage),
    }
  )
);
