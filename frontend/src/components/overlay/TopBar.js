import { Volume2, VolumeX, FastForward, RotateCcw } from "lucide-react";
import { Monogram } from "./Monogram";
import { COUPLE } from "@/experience/config";

const pill =
  "pointer-events-auto glass-pill flex items-center gap-2 rounded-full px-3.5 sm:px-4 py-2 text-[11px] sm:text-xs tracking-[0.22em] uppercase font-ui text-[#E5C158] hover:text-[#FAF6EE] active:scale-95";

export const TopBar = ({ audioOn, onAudio, phase, atEnd, onSkip, onReplay }) => (
  <header className="fixed top-0 inset-x-0 z-50 flex items-center justify-between px-4 sm:px-8 py-4 pointer-events-none">
    <div data-testid="brand-monogram" className="pointer-events-auto glass-pill rounded-full flex items-center gap-3 pl-2.5 pr-2.5 sm:pr-5 py-1.5 text-[#E5C158]">
      <Monogram className="w-7 h-8" />
      <div className="hidden sm:block leading-tight">
        <p className="font-display text-sm tracking-[0.2em]">{COUPLE.brand}</p>
        <p className="font-serif-c italic text-xs text-[#F2DE9C]/80">Shahroz &amp; Afreen</p>
      </div>
    </div>
    <div className="flex items-center gap-2 sm:gap-3">
      <button data-testid="audio-toggle-button" onClick={onAudio} className={pill} aria-pressed={audioOn} aria-label="Toggle music">
        {audioOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        <span className={`eq ${audioOn ? "eq-on" : ""}`} aria-hidden="true"><i /><i /><i /></span>
        <span className="hidden sm:inline">{audioOn ? "Sound on" : "Sound off"}</span>
      </button>
      {!atEnd ? (
        <button data-testid="skip-intro-button" onClick={onSkip} className={pill}>
          <FastForward className="w-4 h-4" />
          {phase !== "ready" ? "Skip intro" : <span>Skip<span className="hidden sm:inline"> to invitation</span></span>}
        </button>
      ) : (
        <button data-testid="replay-intro-button" onClick={onReplay} className={pill}>
          <RotateCcw className="w-4 h-4" />
          <span className="hidden sm:inline">Replay</span>
        </button>
      )}
    </div>
  </header>
);
