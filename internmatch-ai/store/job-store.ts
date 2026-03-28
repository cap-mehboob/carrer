import { create } from "zustand";
import type { ExternalJob } from "@/lib/jobs";

type JobStore = {
  selectedJob: ExternalJob | null;
  setSelectedJob: (j: ExternalJob | null) => void;
};

export const useJobStore = create<JobStore>((set) => ({
  selectedJob: null,
  setSelectedJob: (selectedJob) => set({ selectedJob }),
}));
