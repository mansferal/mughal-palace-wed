import { forwardRef } from "react";

export const ScrollIndicator = forwardRef(function ScrollIndicator({ show, onClick }, ref) {
  return (
    <div ref={ref} className="fixed bottom-4 sm:bottom-5 inset-x-0 z-30 flex justify-center pointer-events-none">
      <button
        data-testid="scroll-down-indicator"
        onClick={onClick}
        className={`scroll-cue pointer-events-auto flex flex-col items-center gap-2 text-[#E5C158]/90 hover:text-[#FAF6EE] ${show ? "is-on" : ""}`}
      >
        <span className="font-ui text-[11px] tracking-[0.45em] uppercase">Scroll to begin the story</span>
        <span className="scroll-line" aria-hidden="true"><i /></span>
      </button>
    </div>
  );
});
