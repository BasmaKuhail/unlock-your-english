import type { LearningLevel } from "@/lib/learner/types";
import { ProgressBunny } from "./progress-bunny";
import { SectionCard } from "./section-card";

type LevelMapProps = {
  level: LearningLevel;
  onOpenSection: (id: string) => void;
};

export function LevelMap({ level, onOpenSection }: LevelMapProps) {
  const total = level.sections.length;
  const completed = level.sections.filter((section) => section.state === "completed").length;
  const percent = total ? Math.round((completed / total) * 100) : 0;

  return (
    <section aria-labelledby="level-map-title" className="overflow-hidden rounded-[2rem] border border-[#e1eaf7] bg-white shadow-[0_18px_60px_rgba(31,66,140,0.06)]">
      <div className="relative overflow-hidden border-b border-[#e6eef9] bg-[#f0f6ff] px-6 py-8 sm:px-10 sm:py-10">
        <div aria-hidden="true" className="absolute -right-16 -top-28 h-64 w-64 rounded-full bg-white/60" />
        <div className="relative z-10 max-w-[68%] sm:max-w-[72%]">
          <h1 id="level-map-title" className="mt-3 break-words text-3xl font-bold tracking-tight text-[#17345e] sm:text-4xl">{level.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-bold text-[#315a91]">
            <span>{completed} of {total} lessons completed</span>
            <span aria-hidden="true" className="h-1 w-1 rounded-full bg-[#9bb3d2]" />
            <span>{percent}% complete</span>
          </div>
          <div role="progressbar" aria-label={`${level.title} progress`} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 max-w-64 overflow-hidden rounded-full bg-[#d6e5f8]">
            <div className="h-full rounded-full bg-brand transition-[width] motion-reduce:transition-none" style={{ width: `${percent}%` }} />
          </div>
        </div>
        <ProgressBunny completed={completed} total={total} className="pointer-events-none absolute bottom-0 right-1 h-[75%] w-[30%] object-contain object-bottom sm:right-6 sm:h-[90%] sm:w-[25%]" />
      </div>

      <div className="px-5 py-8 sm:px-10 sm:py-10">
        <div>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-[#17345e] sm:text-2xl">Choose a lesson</h2>
          <p className="mt-2 text-sm leading-6 text-[#667b96]">Finish each lesson&apos;s resources to unlock the next one.</p>
        </div>
        {total ? (
          <ol className="mt-6 divide-y divide-[#e7edf6] overflow-hidden rounded-[1.5rem] border border-[#e4ebf5]">
            {level.sections.map((section, index) => <SectionCard key={section.id} section={section} index={index} onOpen={() => onOpenSection(section.id)} />)}
          </ol>
        ) : <p className="py-12 text-center text-sm text-[#667b96]">Your lessons will appear here soon.</p>}
      </div>
    </section>
  );
}
