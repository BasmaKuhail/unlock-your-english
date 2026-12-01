import type { LevelSection } from "@/lib/admin/types";

export type SectionState = "completed" | "available" | "locked";

export function areResourcesComplete(resourceIds: string[], completedIds: string[]): boolean {
  const completed = new Set(completedIds);
  return resourceIds.length > 0 && resourceIds.every((id) => completed.has(id));
}

export function getResourceStates(resourceIds: string[], completedIds: string[]): SectionState[] {
  const completed = new Set(completedIds);
  let previousComplete = true;
  return resourceIds.map((id) => {
    const done = completed.has(id);
    const state: SectionState = !previousComplete ? "locked" : done ? "completed" : "available";
    previousComplete = previousComplete && done;
    return state;
  });
}

/** A closed section remains a prerequisite; unpublished content cannot be skipped. */
export function getSectionStates(
  sections: Pick<LevelSection, "id" | "isOpen">[],
  completedIds: string[],
  levelAvailable: boolean,
): SectionState[] {
  const completed = new Set(completedIds);
  let prerequisitesComplete = true;
  return sections.map((section) => {
    const done = completed.has(section.id);
    const state: SectionState = !levelAvailable || !section.isOpen || !prerequisitesComplete
      ? "locked"
      : done ? "completed" : "available";
    prerequisitesComplete = prerequisitesComplete && section.isOpen && done;
    return state;
  });
}
