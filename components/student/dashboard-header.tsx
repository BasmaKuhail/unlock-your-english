import { Logo } from "@/components/ui/logo";

type DashboardHeaderProps = {
  name?: string;
  onLogout: () => void;
};

export function DashboardHeader({ name, onLogout }: DashboardHeaderProps) {
  const initials = name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();

  return (
    <header className="border-b border-[#e7edf6] bg-white">
      <div className="mx-auto flex min-h-[76px] max-w-[1240px] items-center justify-between gap-4 px-5 sm:px-8">
        <div className="flex items-center gap-5 sm:gap-7">
          <Logo label="UYE" />
          <span aria-hidden="true" className="hidden h-7 w-px bg-[#e6ecf5] sm:block" />
          <span className="hidden text-sm font-semibold text-[#75849b] sm:block">My learning space</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          {name && <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eaf2ff] text-xs font-bold text-[#295bb4]" aria-hidden="true">{initials}</span>
            <span className="hidden max-w-36 truncate text-sm font-bold text-[#263d60] sm:block">{name}</span>
          </div>}
          <button type="button" onClick={onLogout} className="rounded-full border border-[#e4eaf3] px-4 py-2 text-xs font-bold text-[#61728b] transition hover:border-[#c9d6e9] hover:bg-[#f7f9fd] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">Sign out</button>
        </div>
      </div>
    </header>
  );
}
