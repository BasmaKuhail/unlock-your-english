"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase/client";
import { clearLearnerSession } from "@/lib/auth/learner-session";
import { learnerRequest } from "@/lib/learner/api";
import { completedSectionFeedback, type ProgressFeedback } from "@/lib/learner/progress-feedback";
import type { LearnerDashboardData } from "@/lib/learner/types";

export function useStudentDashboard() {
  const router = useRouter();
  const [data, setData] = useState<LearnerDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [selectedLevelId, selectLevel] = useState<string | null>(null);
  const [selectedSectionId, selectSection] = useState<string | null>(null);
  const requestVersion = useRef(0);
  const invalidateRequests = useCallback(() => { requestVersion.current++; }, []);

  const reload = useCallback(async () => {
    const version = ++requestVersion.current;
    setError(null);
    setLoading(true);
    try {
      const next = await learnerRequest<LearnerDashboardData>("/api/learner/dashboard");
      if (version === requestVersion.current) setData(next);
    } catch (error) {
      if (version === requestVersion.current) setError(error instanceof Error ? error.message : "Unable to load your dashboard.");
    } finally {
      if (version === requestVersion.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        requestVersion.current++;
        setData(null);
        router.replace("/login");
        return;
      }
      void reload();
    });
    return () => { unsubscribe(); invalidateRequests(); };
  }, [reload, router, invalidateRequests]);

  const level = data?.levels.find((item) => item.id === selectedLevelId) ?? data?.levels[0];
  const section = level?.sections.find((item) => item.id === selectedSectionId && item.state !== "locked");
  const nextSection = level?.sections.find((item) => item.state === "available");


  async function updateResource(resourceId: string, action: "complete" | "undo") {
    if (!level || !section) throw new Error("This lesson is no longer available.");
    const levelId = level.id;
    const sectionId = section.id;
    const result = await learnerRequest<{ sectionCompleted: boolean }>("/api/learner/progress", { method: "POST", body: JSON.stringify({ levelId, sectionId, resourceId, action }) });
    const next = await learnerRequest<LearnerDashboardData>("/api/learner/dashboard");
    setData(next);
    setNotice(action === "complete" && result.sectionCompleted ? "Great work! You finished this lesson. Your progress is saved." : "");
  }

  async function logout() {
    try {
      await signOut(auth);
      clearLearnerSession();
      router.replace("/login");
    } catch { setError("Unable to sign out. Please try again."); }
  }

  return { data, loading, error, notice, level, section, nextSection, reload, updateResource, logout,
    selectLevel: (id: string) => { selectLevel(id); selectSection(null); setNotice(""); },
    selectSection: (id: string | null) => { selectSection(id); setNotice(""); },
  };
}

