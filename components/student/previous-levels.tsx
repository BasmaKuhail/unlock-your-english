import Image from "next/image";
import type { LearningLevel } from "@/lib/learner/types";
import { DashboardSectionHeading } from "./dashboard-section-heading";
import { PreviousLevelCard } from "./previous-level-card";

type PreviousLevelsProps = {
  levels: LearningLevel[];
  onOpenLevel: (id: string) => void;
};

export function PreviousLevels({ levels, onOpenLevel }: PreviousLevelsProps) {
  const previousLevels = levels.filter((level) => !level.isCurrent && level.available);

  if (!previousLevels.length) return null;

  return (
    <section aria-labelledby="previous-levels-title" className="mt-12 overflow-hidden rounded-[1.75rem] border border-[#d8e9fc] bg-gradient-to-br from-[#eef7ff] via-[#e6f1ff] to-[#d5e8ff] px-5 pb-5 sm:mt-16 sm:px-8 sm:pb-8">
      <div className="relative min-h-48 overflow-hidden pt-6 sm:min-h-56 sm:pt-8">
        <div aria-hidden="true" className="absolute right-2 top-4 h-32 w-32 rounded-full bg-white/40 sm:right-8 sm:h-44 sm:w-44" />
        <div aria-hidden="true" className="absolute right-[35%] top-5 h-10 w-10 rounded-full bg-[#c2dcfb]/60 sm:h-14 sm:w-14" />
        <div className="relative z-10 max-w-[60%] sm:max-w-[65%]">
          <DashboardSectionHeading id="previous-levels-title" eyebrow="Your journey" title="Previous levels" description="Revisit your lessons and see how far you&apos;ve come." />
        </div>
        <Image src="/images/bunny/happy.png" alt="" width={240} height={260} className="pointer-events-none absolute bottom-0 right-0 h-full w-[40%] object-contain object-bottom sm:right-2 sm:w-60" />
      </div>
      <hr className="mb-5 border-0 border-t-2 border-[#91b9e6] sm:mb-6" />
      <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {previousLevels.map((level, index) => <PreviousLevelCard key={level.id} level={level} index={index} onOpen={() => onOpenLevel(level.id)} />)}
      </div>
    </section>
  );
}
