"use client";

import { useEffect, useRef, useState } from "react";
import { useStudentDashboard } from "@/hooks/use-student-dashboard";
import { DashboardHeader } from "./dashboard-header";
import { DashboardHome } from "./dashboard-home";
import { LevelMap } from "./level-map";
import { SectionReader } from "./section-reader";

export function StudentDashboard() {
  const dashboard = useStudentDashboard();
  const { data, loading, error, level, section, notice } = dashboard;
  const [levelOpen, setLevelOpen] = useState(false);
  const handledContinue = useRef(false);

  useEffect(() => {
    if (!data || handledContinue.current) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("continue") !== "1") return;
    handledContinue.current = true;
    url.searchParams.delete("continue");
    window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    const current = data.levels.find((item) => item.isCurrent);
    const next = current?.sections.find((item) => item.state === "available");
    if (current && next) {
      dashboard.selectLevel(current.id);
      dashboard.selectSection(next.id);
      // Synchronize the view with the one-time URL action after dashboard data loads.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLevelOpen(true);
    }
  }, [data, dashboard]);

  function openLevel(id: string) {
    dashboard.selectLevel(id);
    setLevelOpen(true);
  }

  function openSection(levelId: string, sectionId: string) {
    dashboard.selectLevel(levelId);
    dashboard.selectSection(sectionId);
    setLevelOpen(true);
  }

  function goHome() {
    dashboard.selectSection(null);
    setLevelOpen(false);
  }

  return <div className="min-h-screen bg-[#f5f8fc]">
    <a href="#learning-content" className="sr-only z-50 rounded-lg bg-white p-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4">Skip to learning content</a>
    <DashboardHeader name={data?.student.name} onLogout={dashboard.logout} />

    <main id="learning-content" className="mx-auto max-w-[1240px] px-5 pb-16 pt-8 sm:px-8 sm:pt-10">
      {error && <div role="alert" className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-800"><span>{error}</span><button type="button" onClick={dashboard.reload} className="font-semibold underline">Try again</button></div>}
      {notice && <p role="status" className="mb-6 rounded-2xl bg-emerald-50 p-4 text-sm text-emerald-800">{notice}</p>}
      {loading && !data ? <div role="status" aria-busy="true" className="rounded-[1.5rem] border border-[#e3eaf5] bg-white p-10 text-sm text-ink/60">Getting your learning space ready...</div> : data && (levelOpen && level ? <>
        {!section && <button type="button" onClick={goHome} className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-brand hover:text-brand-dark"><span aria-hidden="true">&larr;</span> My dashboard</button>}
        {section ? <SectionReader key={`${level.id}/${section.id}`} section={section} levelId={level.id} levelTitle={level.title} sectionNumber={level.sections.findIndex((item) => item.id === section.id) + 1} onUpdateResource={dashboard.updateResource} onBack={() => dashboard.selectSection(null)} canComplete={level.isCurrent} /> : <LevelMap level={level} onOpenSection={dashboard.selectSection} />}
      </> : <DashboardHome data={data} onOpenLevel={openLevel} onOpenSection={openSection} />)}
    </main>
  </div>;
}
