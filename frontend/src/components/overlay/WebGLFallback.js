import { motion } from "framer-motion";
import { COUPLE } from "@/experience/config";
import { Monogram } from "./Monogram";

export const WebGLFallback = () => (
  <main data-testid="webgl-fallback-container" className="fallback min-h-screen relative overflow-hidden flex items-center justify-center px-5 py-24">
    <div className="absolute inset-0 bg-gradient-to-b from-[#0B1838] via-[#06261A] to-[#03140E]" />
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.2 }}
      className="relative text-center max-w-2xl"
    >
      <Monogram className="w-14 h-16 mx-auto text-[#E5C158]" />
      <p className="font-amiri text-lg text-[#F2DE9C] mt-6" dir="rtl">{COUPLE.invocation}</p>
      <h1 className="mt-4">
        <span className="block name-display gold-text">{COUPLE.groom}</span>
        <span className="block font-serif-c italic text-xl tracking-[0.35em] text-[#F2DE9C] my-2">&amp;</span>
        <span className="block name-display gold-text">{COUPLE.bride}</span>
      </h1>
      <p data-testid="webgl-fallback-promise" className="font-display mt-5 text-xs sm:text-sm tracking-[0.2em] sm:tracking-[0.36em] uppercase text-[#F1E9D2]">{COUPLE.promise}</p>
      {COUPLE.dateLine && <p className="font-ui mt-5 text-xs tracking-[0.42em] uppercase text-[#FAF6EE]/90">{COUPLE.dateLine}</p>}
      <p data-testid="webgl-fallback-note" className="font-ui text-xs text-[#F1E9D2]/75 mt-10">
        Your device shows the classic invitation. Open on a newer browser for the full 3D palace.
      </p>
    </motion.div>
  </main>
);
