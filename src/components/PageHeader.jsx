import { ArrowLeft } from "lucide-react";

export default function PageHeader({
  title,
  onBack = () => {},
  right = null,
  className = "",
}) {
  return (
    <header
      className={`sticky top-0 z-20 flex h-[calc(3.5rem+env(safe-area-inset-top))] shrink-0 items-center justify-between bg-[#06353D] px-4 pt-[env(safe-area-inset-top)] ${className}`}
    >
      <div className="flex min-w-0 items-center gap-4">
        <button
          type="button"
          aria-label="Back"
          onClick={onBack}
          className="-ml-1 p-1 text-white"
        >
          <ArrowLeft size={22} />
        </button>
        <h1 className="truncate text-base font-medium text-white">{title}</h1>
      </div>
      {right}
    </header>
  );
}