import { forwardRef } from "react";
import { motion } from "framer-motion";
import { COUPLE } from "@/experience/config";

const EASE = [0.22, 1, 0.36, 1];
const line = {
  hidden: { y: "115%", opacity: 0, transition: { duration: 0.5, ease: EASE } },
  show: { y: "0%", opacity: 1, transition: { duration: 1.3, ease: EASE } },
};
const letter = {
  hidden: { y: "0.7em", opacity: 0, filter: "blur(10px)", transition: { duration: 0.4 } },
  show: { y: "0em", opacity: 1, filter: "blur(0px)", transition: { duration: 1.1, ease: EASE } },
};
const rule = {
  hidden: { scaleX: 0, opacity: 0, transition: { duration: 0.4 } },
  show: { scaleX: 1, opacity: 1, transition: { duration: 1.4, ease: EASE } },
};

const Line = ({ children, className = "", testId }) => (
  <span className="block overflow-hidden py-[0.08em]">
    <motion.span variants={line} className={`block ${className}`} data-testid={testId}>
      {children}
    </motion.span>
  </span>
);

const Name = ({ text, testId }) => (
  <motion.span
    data-testid={testId}
    aria-label={text}
    variants={{ show: { transition: { staggerChildren: 0.045 } }, hidden: { transition: { staggerChildren: 0.01 } } }}
    className="block name-display name-glow py-[0.06em]"
  >
    {text.split(" ").map((word, w) => (
      <span key={w} className="inline-block whitespace-nowrap" aria-hidden="true">
        {word.split("").map((ch, i) => (
          <motion.span key={i} variants={letter} className="inline-block gold-leaf">
            {ch}
          </motion.span>
        ))}
        {w < text.split(" ").length - 1 && <span className="inline-block">&nbsp;</span>}
      </span>
    ))}
  </motion.span>
);

const Ornament = () => (
  <motion.svg variants={rule} viewBox="0 0 240 16" className="mx-auto w-40 sm:w-56 h-4 text-[#E5C158] origin-center" aria-hidden="true">
    <path d="M0 8H96M144 8H240" stroke="currentColor" strokeWidth="0.8" />
    <path d="M104 8L120 1L136 8L120 15Z" fill="none" stroke="currentColor" strokeWidth="1" />
    <circle cx="120" cy="8" r="2" fill="currentColor" />
  </motion.svg>
);

export const TitleReveal = forwardRef(function TitleReveal({ mode }, ref) {
  const invite = mode === "invitation";
  return (
    <>
    <OpeningTitle show={mode === "opening"} />
    <div
      ref={ref}
      className={`title-wrap ${invite ? "is-on" : ""} fixed inset-x-0 z-20 flex justify-center px-4 pointer-events-none top-1/2 -translate-y-1/2`}
    >
      <motion.h1
        data-testid="wedding-invitation-title"
        initial="hidden"
        animate={invite ? "show" : "hidden"}
        variants={{ show: { transition: { staggerChildren: 0.2 } }, hidden: {} }}
        className="text-center"
      >
        <Line className="font-serif-c italic text-sm sm:text-base text-[#F1E9D2]/90 mb-3 max-w-[20rem] sm:max-w-md mx-auto leading-snug" testId="title-invite-message">
          {COUPLE.inviteMessage}
        </Line>
        <Ornament />
        <Name text={COUPLE.groom} testId="title-groom" />
        <Line className="font-script text-[#F2DE9C] text-4xl sm:text-5xl my-1" testId="title-amp">
          &amp;
        </Line>
        <Name text={COUPLE.bride} testId="title-bride" />
        <Ornament />
        <Line className="font-display text-[11px] sm:text-sm tracking-[0.16em] sm:tracking-[0.36em] uppercase text-[#F1E9D2] mt-4 whitespace-nowrap" testId="title-promise">
          {COUPLE.promise}
        </Line>
        <Line className="font-display mt-4 text-2xl sm:text-3xl tracking-[0.22em] uppercase text-[#F2DE9C]" testId="title-date">
          {COUPLE.dateLine}
        </Line>
      </motion.h1>
    </div>
    </>
  );
});

// Opening title, placed in the open night sky above the palace.
const OpeningTitle = ({ show }) => {
  return (
    <div className="fixed inset-x-0 top-[13vh] sm:top-[11vh] z-20 flex justify-center px-4 pointer-events-none">
      <motion.div
        data-testid="opening-sky-title"
        initial="hidden"
        animate={show ? "show" : "hidden"}
        variants={{ show: { transition: { staggerChildren: 0.25 } }, hidden: {} }}
        className="text-center sky-title"
      >
        <Line className="font-display text-[11px] sm:text-xs tracking-[0.5em] uppercase text-[#E5C158]/90" testId="opening-story-name">
          {COUPLE.story}
        </Line>
        <Line className="font-script text-4xl sm:text-6xl text-[#F2DE9C] mt-3 leading-tight" testId="opening-names">
          Shahroz &amp; Afreen
        </Line>
        <Ornament />
      </motion.div>
    </div>
  );
};
