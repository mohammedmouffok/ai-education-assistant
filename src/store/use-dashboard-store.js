import { create } from "zustand";

export const useDashboardStore = create((set) => ({
  activeNav: "Overview",
  courseFilter: "All courses",
  query: "",
  completedTasks: [],
  setActiveNav: (activeNav) => set({ activeNav }),
  setCourseFilter: (courseFilter) => set({ courseFilter }),
  setQuery: (query) => set({ query }),
  toggleTask: (id) => set((state) => ({ completedTasks: state.completedTasks.includes(id) ? state.completedTasks.filter((task) => task !== id) : [...state.completedTasks, id] })),
}));
