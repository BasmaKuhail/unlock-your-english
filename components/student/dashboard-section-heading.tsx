type DashboardSectionHeadingProps = {
  id: string;
  eyebrow: string;
  title: string;
  description: string;
};

export function DashboardSectionHeading({ id, eyebrow, title, description }: DashboardSectionHeadingProps) {
  return (
    <div className="mb-5 sm:mb-6">
      <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand">{eyebrow}</p>
      <h2 id={id} className="mt-2 text-2xl font-bold tracking-tight text-[#132d55] sm:text-[1.75rem]">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[#657895]">{description}</p>
    </div>
  );
}
