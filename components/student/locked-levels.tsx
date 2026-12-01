import Image from "next/image";
import type { LearnerDashboardData } from "@/lib/learner/types";
import { DashboardSectionHeading } from "./dashboard-section-heading";

export function LockedLevels({ levels }: { levels: LearnerDashboardData["lockedLevels"] }) {
  if (!levels.length) return null;

  return (
    <section aria-labelledby="locked-levels-title" className="mt-12 overflow-hidden rounded-[1.75rem] border border-[#e0e9f6] bg-gradient-to-br from-[#f6f9fe] via-[#edf4fc] to-[#dcecfb] px-5 pb-5 sm:mt-16 sm:px-8 sm:pb-8">
      <div className="relative min-h-40 overflow-hidden pt-6 sm:min-h-48 sm:pt-8">
        <div aria-hidden="true" className="absolute right-2 top-4 h-32 w-32 rounded-full bg-white/50 sm:right-8 sm:h-36 sm:w-36" />
        <div aria-hidden="true" className="absolute right-[35%] top-5 h-10 w-10 rounded-full bg-[#cce3f7]/70 sm:h-14 sm:w-14" />
        <div className="relative z-10 max-w-[60%] sm:max-w-[65%]">
          <DashboardSectionHeading id="locked-levels-title" eyebrow="More to discover" title="Coming up next" description="Finish the previous level to unlock the next one." />
        </div>
        <Image src="/images/bunny/locked.png" alt="" width={190} height={175} className="pointer-events-none absolute bottom-0 right-1 h-[85%] w-[38%] object-contain object-bottom sm:right-5 sm:w-48" />
      </div>
      <hr className="mb-5 border-0 border-t-2 border-[#a0bedb] sm:mb-6" />
      <ul className="relative grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {levels.map((level) => <li key={level.id} className="flex min-w-0 items-center gap-4 rounded-[1.25rem] border border-[#e4eaf3] bg-white px-5 py-4">
          <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f1f4f9] text-[#8492a7]"><svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="10" width="14" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg></span>
          <div className="min-w-0"><h3 className="break-words text-sm font-bold text-[#263d60]">{level.title}</h3><p className="mt-1 text-xs font-medium text-[#8592a5]">Locked</p></div>
        </li>)}
      </ul>
    </section>
  );
}
