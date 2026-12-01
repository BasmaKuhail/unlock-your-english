import type { LevelResource } from "@/lib/admin/types";
import type { SectionState } from "./progression";

export type LearningResource = LevelResource | { id: string; title: string; order: number; type: "locked" };

export type LearningSection = {
  id: string;
  title: string;
  state: SectionState;
  resources: LearningResource[];
  completedResourceIds: string[];
};

export type LearningLevel = {
  id: string;
  title: string;
  description: string;
  isCurrent: boolean;
  available: boolean;
  sections: LearningSection[];
};

export type LearnerDashboardData = {
  student: { name: string; studentId: string };
  levels: LearningLevel[];
  lockedLevels: { id: string; title: string }[];
};
