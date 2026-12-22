export default function Marquee({
  items,
  accent = "#CCFF00",
  className = "",
}: {
  items: string[];
  accent?: string;
  className?: string;
}) {
  const sequence = [...items, ...items];

  return (
    <div className={`overflow-hidden border-y border-white/10 bg-[#0B0C0F]/80 py-4 backdrop-blur-md ${className}`}>
      <div className="marquee-track flex w-max items-center gap-8 whitespace-nowrap pr-8">
        {sequence.map((item, index) => (
          <div key={`${item}-${index}`} className="flex items-center gap-8">
            <span className="font-display-ru text-lg font-semibold tracking-tight text-[#ECEEEA] sm:text-2xl">
              {item}
            </span>
            <span className="inline-block h-2 w-2 rotate-45" style={{ backgroundColor: accent }} aria-hidden="true" />
          </div>
        ))}
      </div>
    </div>
  );
}
