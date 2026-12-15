import { forwardRef } from "react";
import { Monogram } from "./Monogram";
import { COUPLE } from "@/experience/config";

export const IntroCurtain = forwardRef(function IntroCurtain({ loading }, ref) {
  return (
    <div ref={ref} data-testid="intro-curtain" className="intro-curtain fixed inset-0 z-40 flex items-center justify-center">
      <div data-crest className="flex flex-col items-center gap-6 text-[#E5C158]">
        <Monogram className="w-20 h-24 sm:w-24 sm:h-28 crest-glow" />
        <p className="font-amiri text-lg sm:text-xl text-[#F2DE9C]/90" dir="rtl">{COUPLE.invocation}</p>
        <p data-testid="intro-loading-status" className="font-ui text-[11px] sm:text-xs tracking-[0.5em] uppercase text-[#E5C158]/80 curtain-pulse">
          {loading ? "Preparing the palace" : "The palace awaits"}
        </p>
        <span className={`loader-line ${loading ? "" : "is-done"}`} aria-hidden="true"><i /></span>
      </div>
    </div>
  );
});
