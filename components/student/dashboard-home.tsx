import Image from "next/image";
import { ArrowRightIcon } from "@/components/ui/icons";
import type { LearnerDashboardData, LearningLevel } from "@/lib/learner/types";
import { LockedLevels } from "./locked-levels";
import { PreviousLevels } from "./previous-levels";
import { ProgressBar } from "./progress-bar";

type DashboardHomeProps = {
  data: LearnerDashboardData;
  onOpenLevel: (id: string) => void;
  onOpenSection: (levelId: string, sectionId: string) => void;
};

function WelcomeBanner({ name }: { name: string }) {
  const firstName = name.trim().split(/\s+/)[0] || "Learner";

  return (
    <section className="relative min-h-[340px] overflow-hidden rounded-[2rem] bg-[#dcecff] px-7 pt-9 sm:min-h-[400px] sm:px-10 sm:pt-11">
      <div aria-hidden="true" className="absolute -right-16 -top-24 h-80 w-80 rounded-full bg-white/35" />
      <div className="relative z-10 max-w-[58%]">
        <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-brand">Your learning space</p>
        <h1 className="break-words text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-5xl">Welcome back,<br /><span className="text-brand">{firstName}!</span></h1>
        <p className="mt-5 text-sm font-medium text-ink/60 sm:text-base">Ready for your next adventure?</p>
      </div>
      <Image src="/waving-school.png" alt="" width={500} height={700} priority className="pointer-events-none absolute -bottom-5 -right-3 h-[72%] w-[48%] object-contain object-bottom sm:-right-1 sm:h-[88%]" />
    </section>
  );
}

function CurrentLevelCard({ level, onOpenLevel, onOpenSection }: { level?: LearningLevel; onOpenLevel: (id: string) => void; onOpenSection: (levelId: string, sectionId: string) => void }) {
  const completed = level?.sections.filter((section) => section.state === "completed").length ?? 0;
  const total = level?.sections.length ?? 0;
  const next = level?.sections.find((section) => section.state === "available");
  const allCompleted = total > 0 && completed === total;

  return (
    <article className="flex h-full flex-col rounded-[1.5rem] border border-[#e3eaf5] bg-white p-6 shadow-[0_12px_40px_rgba(31,66,140,0.04)] sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#7387a4]">Current level</p><h3 className="mt-2 break-words text-xl font-bold tracking-tight text-[#17345e] sm:text-2xl">{level?.title ?? "Your learning journey"}</h3></div>
        {level && <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${level.available ? "bg-[#e9f8f3] text-[#2b806c]" : "bg-[#f1f4f8] text-[#74849a]"}`}>{!level.available ? "Locked" : allCompleted ? "Completed" : "In progress"}</span>}
      </div>
      {level ? <>
        <div className="mt-7"><ProgressBar completed={completed} total={total} label="Level progress" /><p className="mt-2 text-xs font-medium text-[#8291a7]">{completed} of {total} lessons completed</p></div>
        <div className="mt-6 rounded-2xl bg-[#f5f8fd] p-4 sm:p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#8191a9]">{next ? "Up next" : "Your journey"}</p>
          <p className="mt-2 break-words text-base font-bold text-[#233e67]">{next?.title ?? (!level.available ? "This level is locked" : !total ? "Lessons are coming soon" : allCompleted ? "Level completed!" : "Your next lesson is locked")}</p>
          <p className="mt-1 text-sm leading-6 text-[#71829c]">{next ? "Pick up where you left off." : !level.available ? "Ask your teacher when it will be available." : !total ? "Your teacher is preparing your lessons." : allCompleted ? "Great work! You can revisit your lessons anytime." : "Check back later or ask your teacher for help."}</p>
        </div>
        <div className="mt-auto flex flex-wrap items-center gap-4 pt-6">
          {next && <button type="button" onClick={() => onOpenSection(level.id, next.id)} className="inline-flex items-center gap-3 rounded-full bg-[#173d91] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#2854aa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">Continue learning <ArrowRightIcon className="h-4 w-4" /></button>}
          {total > 0 && <button type="button" onClick={() => onOpenLevel(level.id)} className="rounded-full px-1 py-2 text-sm font-bold text-[#315fac] transition hover:text-[#173d91] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">View learning map <span aria-hidden="true">&rarr;</span></button>}
        </div>
      </> : <p className="mt-6 text-sm leading-6 text-[#71829c]">Your teacher will assign your first level soon. Check back when it&apos;s ready.</p>}
    </article>
  );
}

export function DashboardHome({ data, onOpenLevel, onOpenSection }: DashboardHomeProps) {
  const currentLevel = data.levels.find((level) => level.isCurrent);

  return <>
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <WelcomeBanner name={data.student.name} />
      <section aria-label="Current level">
        <CurrentLevelCard level={currentLevel} onOpenLevel={onOpenLevel} onOpenSection={onOpenSection} />
      </section>
    </div>
    <PreviousLevels levels={data.levels} onOpenLevel={onOpenLevel} />
    <LockedLevels levels={data.lockedLevels} />
  </>;
}
