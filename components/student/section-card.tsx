import { CheckIcon, ArrowRightIcon } from "@/components/ui/icons";
import type { LearningSection } from "@/lib/learner/types";

type SectionCardProps = {
  section: LearningSection;
  index: number;
  onOpen: () => void;
};

export function SectionCard({ section, index, onOpen }: SectionCardProps) {
  const locked = section.state === "locked";
  const completed = section.state === "completed";
  const status = locked ? "Locked" : completed ? "Completed" : "Ready to start";

  return <li>
    <button type="button" disabled={locked} onClick={onOpen} className="group flex w-full items-center gap-4 bg-white px-4 py-5 text-left transition hover:bg-[#f7faff] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-brand disabled:cursor-not-allowed disabled:bg-[#fafbfd] sm:px-6">
      <span aria-hidden="true" className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-bold ${locked ? "bg-[#edf1f6] text-[#8a98aa]" : completed ? "bg-[#e8f8f2] text-[#218574]" : "bg-[#eaf2ff] text-brand"}`}>
        {completed ? <CheckIcon className="h-5 w-5" /> : locked ? <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="5" y="10" width="14" height="11" rx="3" /><path d="M8 10V7a4 4 0 0 1 8 0v3" /></svg> : String(index + 1).padStart(2, "0")}
      </span>
      <span className="min-w-0 flex-1"><span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#8090a6]">Lesson {index + 1}</span><span className={`mt-1 block break-words text-base font-bold ${locked ? "text-[#8492a5]" : "text-[#17345e]"}`}>{section.title}</span></span>
      <span className={`shrink-0 text-xs font-bold ${locked ? "text-[#8492a5]" : completed ? "text-[#218574]" : "text-brand"}`}>{status}</span>
      {!locked && <ArrowRightIcon className="h-4 w-4 shrink-0 text-[#7890ad] group-hover:text-brand" />}
    </button>
  </li>;
}
