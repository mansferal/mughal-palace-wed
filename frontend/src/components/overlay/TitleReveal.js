import { forwardRef } from "react";
import { motion } from "framer-motion";
import { COUPLE } from "@/experience/config";

const EASE = [0.22, 1, 0.36, 1];
const line = {
  hidden: { y: "115%", opacity: 0 },
  show: { y: "0%", opacity: 1, transition: { duration: 1.3, ease: EASE } },
};

const Line = ({ children, className = "", testId }) => (
  <span className="block overflow-hidden py-[0.08em]">
    <motion.span variants={line} className={`block ${className}`} data-testid={testId}>
      {children}
    </motion.span>
  </span>
);

export const TitleReveal = forwardRef(function TitleReveal({ show }, ref) {
  return (
    <div ref={ref} className="title-wrap fixed inset-x-0 bottom-[16vh] sm:bottom-[14vh] z-20 flex justify-center px-4 pointer-events-none">
      <motion.h1
        data-testid="wedding-invitation-title"
        initial="hidden"
        animate={show ? "show" : "hidden"}
        variants={{ show: { transition: { staggerChildren: 0.22 } }, hidden: {} }}
        className="text-center"
      >
        <Line className="font-amiri text-base sm:text-lg text-[#F2DE9C]/90 mb-3" testId="title-invocation">
          <span dir="rtl">{COUPLE.invocation}</span>
        </Line>
        <Line className="name-display gold-text" testId="title-groom">{COUPLE.groom}</Line>
        <Line className="font-serif-c italic text-[#F2DE9C] text-xl sm:text-2xl tracking-[0.35em] my-1 sm:my-2" testId="title-weds">
          <span className="ornament-rule">weds</span>
        </Line>
        <Line className="name-display gold-text" testId="title-bride">{COUPLE.bride}</Line>
        <Line className="font-ui mt-4 text-xs sm:text-sm tracking-[0.42em] uppercase text-[#FAF6EE]/90" testId="title-date">
          {COUPLE.dateLine}
        </Line>
      </motion.h1>
    </div>
  );
});
