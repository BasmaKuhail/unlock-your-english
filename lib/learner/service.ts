import "server-only";

import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/firebase/admin";
import { areResourcesComplete, getResourceStates, getSectionStates } from "./progression";
import type { LearnerDashboardData } from "./types";
import type { LevelResource } from "@/lib/admin/types";

export class LearnerAccessError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = "LearnerAccessError";
  }
}

export async function requireLearner(authorization: string | null) {
  const token = authorization?.match(/^Bearer (.+)$/i)?.[1];
  if (!token) throw new LearnerAccessError("Please sign in to continue.", 401);
  let uid: string;
  try {
    uid = (await adminAuth.verifyIdToken(token, true)).uid;
  } catch {
    throw new LearnerAccessError("Your session expired. Please sign in again.", 401);
  }
  const ref = adminDb.collection("users").doc(uid);
  const snapshot = await ref.get();
  const student = snapshot.data();
  if (!student || student.role !== "student" || student.status !== "active") {
    throw new LearnerAccessError("Your learning account is unavailable. Please contact your teacher.", 403);
  }
  return { uid, ref, student };
}

function stringIds(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((id): id is string => typeof id === "string") : [];
}

export async function loadDashboard(authorization: string | null): Promise<LearnerDashboardData> {
  const { ref, student } = await requireLearner(authorization);
  const [history, allLevels] = await Promise.all([
    ref.collection("learningProgress").get(),
    adminDb.collection("levels").orderBy("order", "asc").get(),
  ]);
  const progress = new Map(history.docs.map((doc) => [doc.id, stringIds(doc.get("completedSectionIds"))]));
  const levelIds = new Set(progress.keys());
  if (typeof student.currentLevelId === "string") levelIds.add(student.currentLevelId);
  const levels = await Promise.all([...levelIds].map(async (id) => {
    const levelRef = adminDb.collection("levels").doc(id);
    const [level, sections] = await Promise.all([levelRef.get(), levelRef.collection("sections").orderBy("order").get()]);
    if (!level.exists) return null;
    const isCurrent = id === student.currentLevelId;
    const available = level.get("isOpen") === true && (!isCurrent || student.levelOpen === true);
    const states = getSectionStates(sections.docs.map((section) => ({ id: section.id, isOpen: section.get("isOpen") === true })), progress.get(id) ?? [], available);
    return {
      id, title: String(level.get("title") ?? "Learning level"), description: String(level.get("description") ?? ""),
      isCurrent, available,
      sections: await Promise.all(sections.docs.map(async (section, index) => {
        const state = !isCurrent && states[index] !== "completed" ? "locked" : states[index];
        const [resourceSnapshot, resourceProgress] = state === "locked" ? [null, null] : await Promise.all([
          section.ref.collection("resources").orderBy("order").get(),
          ref.collection("learningProgress").doc(id).collection("resourceProgress").doc(section.id).get(),
        ]);
        const resourceDocs = resourceSnapshot?.docs ?? [];
        const completedResourceIds = state === "completed" ? resourceDocs.map((resource) => resource.id) : stringIds(resourceProgress?.get("completedResourceIds"));
        const resourceStates = getResourceStates(resourceDocs.map((resource) => resource.id), completedResourceIds);
        const resources = resourceDocs.map((resource, resourceIndex) => {
          const data = resource.data();
          if (resourceStates[resourceIndex] === "locked") return { id: resource.id, title: String(data.title ?? "Resource"), order: Number(data.order ?? resourceIndex), type: "locked" as const };
          // Storage keys stay on the server. Files are opened through the access endpoint.
          const { storagePath: _storagePath, ...publicData } = data;
          void _storagePath;
          return { ...publicData, id: resource.id, storagePath: "" } as LevelResource;
        });
        return { id: section.id, title: String(section.get("title") ?? "Section"), state, resources, completedResourceIds };
      })),
    };
  }));
  const loadedLevels = levels.filter((level) => level !== null);
  const visibleLevels = new Map(loadedLevels.map((level) => [level.id, level]));
  return {
    student: { name: String(student.name ?? "Learner"), studentId: String(student.studentId ?? "") },
    levels: loadedLevels.sort((a, b) => Number(b.isCurrent) - Number(a.isCurrent)),
    lockedLevels: allLevels.docs.filter((level) => {
      const loaded = visibleLevels.get(level.id);
      return !loaded || (!loaded.isCurrent && !loaded.available);
    }).map((level) => ({ id: level.id, title: String(level.get("title") ?? "Learning level") })),
  };
}

export async function updateResourceProgress(authorization: string | null, levelId: string, sectionId: string, resourceId: string, action: "complete" | "undo") {
  const { ref } = await requireLearner(authorization);
  const levelRef = adminDb.collection("levels").doc(levelId);
  const progressRef = ref.collection("learningProgress").doc(levelId);
  const resourceProgressRef = progressRef.collection("resourceProgress").doc(sectionId);
  return adminDb.runTransaction(async (transaction) => {
    const [studentDoc, level, sections, progress] = await Promise.all([
      transaction.get(ref), transaction.get(levelRef),
      transaction.get(levelRef.collection("sections").orderBy("order")), transaction.get(progressRef),
    ]);
    const student = studentDoc.data();
    if (student?.role !== "student" || student.status !== "active" || student.currentLevelId !== levelId || student.levelOpen !== true || level.get("isOpen") !== true) {
      throw new LearnerAccessError("This level is not available for completion.", 403);
    }
    const index = sections.docs.findIndex((section) => section.id === sectionId);
    if (index < 0) throw new LearnerAccessError("Section not found.", 404);
    const completed = stringIds(progress.get("completedSectionIds"));
    const states = getSectionStates(sections.docs.map((section) => ({ id: section.id, isOpen: section.get("isOpen") === true })), completed, true);
    if (states[index] === "locked") throw new LearnerAccessError("Finish the previous section first, or ask your teacher to open this section.", 403);
    const [resources, resourceProgress] = await Promise.all([
      transaction.get(sections.docs[index].ref.collection("resources").orderBy("order")),
      transaction.get(resourceProgressRef),
    ]);
    if (resources.empty) throw new LearnerAccessError("Your teacher is still preparing this section’s resources.", 403);
    const resourceIds = resources.docs.map((resource) => resource.id);
    if (!resourceIds.includes(resourceId)) throw new LearnerAccessError("Resource not found.", 404);
    const savedResources = states[index] === "completed" ? resourceIds : stringIds(resourceProgress.get("completedResourceIds"));
    const resourceIndex = resourceIds.indexOf(resourceId);
    if (getResourceStates(resourceIds, savedResources)[resourceIndex] === "locked") throw new LearnerAccessError("Finish the previous resource first.", 403);
    const completedResourceIds = action === "undo" ? savedResources.filter((id) => id !== resourceId) : [...new Set([...savedResources, resourceId])];
    const sectionCompleted = areResourcesComplete(resourceIds, completedResourceIds);
    transaction.set(resourceProgressRef, { completedResourceIds, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    transaction.set(progressRef, {
      completedSectionIds: sectionCompleted ? [...new Set([...completed, sectionId])] : completed.filter((id) => id !== sectionId), updatedAt: FieldValue.serverTimestamp(),
    }, { merge: true });
    return { sectionCompleted };
  });
}
