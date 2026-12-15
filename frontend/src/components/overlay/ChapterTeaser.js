import { motion } from "framer-motion";
import Marquee from "react-fast-marquee";
import { ArrowUp } from "lucide-react";
import { COUPLE } from "@/experience/config";
import { Monogram } from "./Monogram";

const reveal = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] },
};

const MARQUEE = ["Shahroz", "✦", "Afreen", "✦", "A Royal Union", "✦", "Bismillah", "✦"];

export const ChapterTeaser = ({ onBack }) => (
  <section data-testid="chapter-teaser" className="chapter relative z-[35] overflow-hidden">
    <div className="relative mx-auto max-w-4xl px-6 sm:px-10 pt-28 sm:pt-40 pb-20 text-center">
      <motion.div {...reveal} className="flex flex-col items-center">
        <Monogram className="w-12 h-14 text-[#D4AF37]" />
        <p data-testid="closing-invite-message" className="font-serif-c italic text-lg md:text-xl text-[#F1E9D2]/90 mt-8 max-w-xl leading-relaxed">
          {COUPLE.inviteMessage}
        </p>
        <h2 data-testid="closing-names" className="font-display text-3xl sm:text-5xl lg:text-6xl text-[#FAF6EE] mt-8 leading-[1.1] tracking-[0.06em]">
          {COUPLE.groom}
          <span className="block font-script text-4xl sm:text-5xl text-[#F2DE9C] my-3 normal-case tracking-normal">&amp;</span>
          {COUPLE.bride}
        </h2>
        <p className="font-display text-[11px] sm:text-sm tracking-[0.2em] sm:tracking-[0.36em] uppercase text-[#E5C158] mt-8">{COUPLE.promise}</p>
        <div className="flex items-center gap-4 mt-8" aria-hidden>
          <span className="h-px w-16 bg-[#D4AF37]/50" />
          <span className="w-2 h-2 rotate-45 border border-[#D4AF37]" />
          <span className="h-px w-16 bg-[#D4AF37]/50" />
        </div>
        <p data-testid="closing-date" className="font-display text-2xl sm:text-3xl text-[#FAF6EE] mt-6 tracking-[0.2em] uppercase">{COUPLE.dateLine}</p>
      </motion.div>
    </div>
    <div className="py-10 border-y border-[#D4AF37]/20" data-testid="editorial-marquee">
      <Marquee speed={28} autoFill>
        {MARQUEE.map((w, i) => (
          <span key={i} className={`mx-6 sm:mx-10 font-display text-5xl sm:text-7xl ${w === "✦" ? "text-[#D4AF37] text-3xl sm:text-4xl" : "outline-text"}`}>
            {w}
          </span>
        ))}
      </Marquee>
    </div>
    <div className="mx-auto max-w-6xl px-6 sm:px-10 py-14 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
      <p className="font-serif-c italic text-[#F1E9D2]/80 text-base">
        With love and prayers — {COUPLE.dateLine}
      </p>
      <button data-testid="back-to-doors-button" onClick={onBack} className="glass-pill rounded-full px-5 py-2.5 font-ui text-xs tracking-[0.3em] uppercase text-[#E5C158] hover:text-[#FAF6EE] flex items-center gap-2">
        <ArrowUp className="w-4 h-4" /> Return to the doors
      </button>
    </div>
  </section>
);
