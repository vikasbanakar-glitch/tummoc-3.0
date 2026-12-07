import { useState, useId } from "react";
import { ChevronDown } from "lucide-react";

export default function TermsAccordion({ terms = [] }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <section className="mx-3 mt-3 mb-6 rounded-xl bg-white shadow-sm">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-4 text-left"
      >
        <span className="text-base text-gray-900">Terms and Conditions</span>
        <ChevronDown
          size={20}
          className={`text-gray-900 transition-transform duration-200 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Smooth expand/collapse */}
      <div
        id={panelId}
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="overflow-hidden">
          <ol className="list-decimal space-y-2 px-4 pb-4 pl-9 text-sm text-gray-600">
            {terms.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}