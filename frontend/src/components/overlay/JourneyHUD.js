import { forwardRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { JOURNEY } from "@/experience/config";
import { SCENE_AT } from "@/experience/journey";

// Scene caption (bottom-left) + vertical progress rail (right) for the seven-scene story.
export const JourneyHUD = forwardRef(function JourneyHUD({ index, visible }, railRef) {
  const stage = JOURNEY[index];
  return (
    <>
      <div
        data-testid="journey-caption"
        className={`fixed left-4 sm:left-8 bottom-5 sm:bottom-8 z-[25] pointer-events-none transition-opacity duration-700 ${visible ? "opacity-100" : "opacity-0"}`}
      >
        <AnimatePresence initial={false}>
          <motion.div
            key={stage.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18, position: "absolute" }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="caption-card bottom-0 left-0"
          >
            <span className="flex items-baseline">
              <span className="font-display text-xl sm:text-2xl text-[#E5C158] mr-3">{stage.numeral}</span>
              <span className="font-display text-sm sm:text-base tracking-[0.18em] uppercase text-[#FAF6EE]">{stage.title}</span>
            </span>
            {stage.line && <span className="block font-serif-c italic text-base sm:text-lg text-[#F1E9D2] mt-1.5 leading-snug">{stage.line}</span>}
          </motion.div>
        </AnimatePresence>
      </div>
      <div
        data-testid="journey-progress-rail"
        className={`journey-rail fixed right-3 sm:right-7 top-1/2 -translate-y-1/2 z-[25] pointer-events-none transition-opacity duration-700 ${visible ? "opacity-100" : "opacity-0"}`}
      >
        <span ref={railRef} className="rail-fill" />
        {JOURNEY.map((j, i) => (
          <span key={j.id} className={`rail-dot ${i <= index ? "is-on" : ""}`} style={{ top: `${(SCENE_AT[i] ?? 0) * 100}%` }} />
        ))}
      </div>
    </>
  );
});
