"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import type { LearningSection } from "@/lib/learner/types";
import { ResourceView } from "./resource-view";

type SectionReaderProps = {
  section: LearningSection;
  levelId: string;
  levelTitle: string;
  sectionNumber: number;
  onUpdateResource: (id: string, action: "complete" | "undo") => Promise<void>;
  onBack: () => void;
  canComplete: boolean;
};

export function SectionReader({ section, levelId, levelTitle, sectionNumber, onUpdateResource, onBack, canComplete }: SectionReaderProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => { headingRef.current?.focus(); }, [section.id]);
  const completed = section.state === "completed";
  const resourceCount = section.resources.length;
  const completedCount = section.resources.filter((resource) => resource.type !== "locked" && section.completedResourceIds.includes(resource.id)).length;

  return <section aria-labelledby="section-heading">
    <button type="button" onClick={onBack} className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-brand transition hover:text-brand-dark"><span aria-hidden="true">&larr;</span> Back to learning map</button>
    <div className="relative overflow-hidden rounded-[2rem] bg-[#dcecff] px-6 pt-8 sm:px-10 sm:pt-10">
      <div aria-hidden="true" className="absolute -right-16 -top-28 h-80 w-80 rounded-full bg-white/35" />
      <div className="relative z-10 max-w-[70%] pb-10 sm:max-w-[65%] sm:pb-12">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand sm:text-xs">{levelTitle} <span className="px-1.5 text-brand/40">/</span> Lesson {String(sectionNumber).padStart(2, "0")}</p>
        <h1 ref={headingRef} tabIndex={-1} id="section-heading" className="mt-4 break-words text-3xl font-bold leading-tight tracking-tight outline-none sm:text-5xl">{section.title}</h1>
        <p className="mt-4 max-w-md text-sm leading-6 text-ink/65 sm:text-base">Explore each activity at your own pace. Your progress is saved as you go.</p>
        <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/85 px-4 py-2 text-xs font-bold text-[#2457a7]"><span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#46b7ed]" />{completed ? "Lesson completed" : `${completedCount} of ${resourceCount} resources completed`}</span>
      </div>
      <Image src="/images/bunny/book.png" alt="" width={400} height={400} priority className="pointer-events-none absolute bottom-0 right-0 h-[55%] w-[32%] object-contain object-bottom sm:right-8 sm:h-[90%] sm:w-[30%]" />
    </div>
    <div className="mt-9">
      <div className="mb-5"><p className="text-xs font-bold uppercase tracking-[0.16em] text-brand">Your learning journey</p><h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">Let&apos;s learn together</h2><p className="mt-2 text-sm leading-6 text-ink/55">Read to the end, listen to the full audio, and finish each activity to complete this lesson.</p></div>
      <div className="divide-y divide-[#e7edf6] overflow-hidden rounded-[1.5rem] border border-[#e4edfc] bg-white shadow-[0_10px_35px_rgba(31,66,140,0.035)]">
        {section.resources.map((resource, index) => resource.type === "locked" ? <div key={resource.id} className="flex items-center gap-4 bg-[#fafbfd] px-5 py-6 sm:px-8"><span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#edf1f6] text-[#8492a5]"><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="10" width="14" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg></span><div className="min-w-0 flex-1"><p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#8492a5]">Resource {index + 1}</p><h3 className="mt-1 break-words text-base font-bold text-[#8492a5]">{resource.title}</h3></div><span className="text-xs font-bold text-[#8492a5]">Locked</span></div> : <ResourceView key={resource.id} resource={resource} levelId={levelId} sectionId={section.id} index={index} completed={section.completedResourceIds.includes(resource.id)} canComplete={canComplete} onUpdate={onUpdateResource} />)}
        {!resourceCount && <div className="p-7"><h3 className="font-bold">Something new is on its way!</h3><p className="mt-2 text-sm leading-6 text-ink/60">Your teacher is preparing resources for this lesson. Check back soon.</p></div>}
      </div>
      {completed && <p role="status" className="mt-5 rounded-2xl bg-emerald-50 p-4 text-sm font-semibold leading-6 text-emerald-800">You&apos;ve completed this lesson. Come back anytime to practise.</p>}
    </div>
  </section>;
}
