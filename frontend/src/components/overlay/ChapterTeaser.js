import { motion } from "framer-motion";
import Marquee from "react-fast-marquee";
import { ArrowUp } from "lucide-react";
import { CHAPTERS, COUPLE } from "@/experience/config";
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
    <div className="relative mx-auto max-w-6xl px-6 sm:px-10 pt-28 sm:pt-40 pb-16">
      <motion.div {...reveal} className="flex items-start gap-5">
        <Monogram className="w-10 h-12 text-[#D4AF37] shrink-0 mt-2" />
        <div>
          <p className="font-ui text-xs tracking-[0.45em] uppercase text-[#E5C158]">Chapter IV · in the next stage</p>
          <h2 className="font-display text-4xl sm:text-5xl lg:text-6xl text-[#FAF6EE] mt-4 leading-[1.05]">
            The Story <span className="gold-text">Continues</span>
          </h2>
          <p className="font-serif-c text-lg md:text-xl text-[#F1E9D2]/85 mt-6 max-w-xl leading-relaxed">
            You have walked through the gates, the grand corridor and the fountain courtyard. Next, the story of{" "}
            {COUPLE.groom.split(" ")[0]} and {COUPLE.bride.split(" ")[0]} unfolds, hall by hall.
          </p>
        </div>
      </motion.div>
      <motion.ol {...reveal} className="mt-16 sm:mt-24 grid sm:grid-cols-2 lg:grid-cols-3 border-t border-[#D4AF37]/25">
        {CHAPTERS.map((c) => (
          <li
            key={c.id}
            data-testid={`chapter-item-${c.id}`}
            className="chapter-item group flex items-baseline gap-5 py-6 pr-6 border-b border-[#D4AF37]/20"
          >
            <span className="font-display text-2xl text-[#D4AF37] w-10">{c.numeral}</span>
            <span className="flex-1">
              <span className="block font-serif-c text-xl text-[#FAF6EE] group-hover:text-[#F2DE9C] transition-colors">{c.title}</span>
              <span className="block font-ui text-[11px] tracking-[0.35em] uppercase text-[#E5C158]/75 mt-1">
                {c.ready ? "Now open" : "Coming soon"}
              </span>
            </span>
          </li>
        ))}
      </motion.ol>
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
        With love and prayers{COUPLE.dateLine ? ` — ${COUPLE.dateLine}` : ""}
      </p>
      <button data-testid="back-to-doors-button" onClick={onBack} className="glass-pill rounded-full px-5 py-2.5 font-ui text-xs tracking-[0.3em] uppercase text-[#E5C158] hover:text-[#FAF6EE] flex items-center gap-2">
        <ArrowUp className="w-4 h-4" /> Return to the doors
      </button>
    </div>
  </section>
);
