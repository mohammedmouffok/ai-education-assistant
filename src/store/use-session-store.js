import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

// Holds the student's profile and backend session IDs.
// Note: Quiz/evaluation sessions and Chat sessions use SEPARATE stores on the backend,
// so quizSessionId and chatSessionId are tracked independently.
export const useSessionStore = create(
  persist(
    (set) => ({
      profile: null, // { firstName, lastName, age, module, sessionCode }
      chatSessionId: null, // UUID returned by POST /api/chat
      quizSessionId: "", // Session ID for /api/quiz/* and /api/recommendations
      quizQuestions: [], // Last generated AI quiz questions
      quizResult: null, // Last result from POST /api/quiz/submit
      recommendationsData: null, // Last result from POST /api/recommendations

      setProfile: (profile) =>
        set({
          profile,
          quizSessionId: profile?.sessionCode || "",
          chatSessionId: null,
          quizQuestions: [],
          quizResult: null,
          recommendationsData: null,
        }),
      setChatSessionId: (chatSessionId) => set({ chatSessionId }),
      setQuizSessionId: (quizSessionId) => set({ quizSessionId }),
      setQuizQuestions: (quizQuestions) => set({ quizQuestions }),
      setQuizResult: (quizResult) => set({ quizResult }),
      setRecommendationsData: (recommendationsData) => set({ recommendationsData }),
      clearProfile: () =>
        set({
          profile: null,
          chatSessionId: null,
          quizSessionId: "",
          quizQuestions: [],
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
