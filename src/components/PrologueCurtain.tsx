import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { PROLOGUE_COPY } from '../data/narrative';

interface PrologueCurtainProps {
  visible: boolean;
  reducedMotion: boolean;
  onBegin: () => void;
}

export const PrologueCurtain: React.FC<PrologueCurtainProps> = ({
  visible,
  reducedMotion,
  onBegin,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const phraseRef = useRef<HTMLParagraphElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible || reducedMotion) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        phraseRef.current,
        { opacity: 0, y: 10 },
        { opacity: 1, y: 0, duration: 1.0 },
        0.12,
      )
        .fromTo(
          titleRef.current,
          { opacity: 0, y: 14, letterSpacing: '0.02em' },
          { opacity: 1, y: 0, letterSpacing: '-0.025em', duration: 1.1 },
          0.42,
        )
        .fromTo(
          subtitleRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.9 },
          0.8,
        )
        .fromTo(
          actionsRef.current,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.85 },
          1.1,
        );
    }, containerRef);

    return () => ctx.revert();
  }, [visible, reducedMotion]);

  return (
    <section
      ref={containerRef}
      aria-label="Prólogo"
      aria-hidden={!visible}
      className={`fixed inset-0 z-30 flex flex-col items-center justify-center px-6 text-center transition-opacity duration-1000 ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 78% 68% at 50% 48%, rgba(8, 8, 11, 0.56) 0%, rgba(8, 8, 11, 0.86) 100%)',
      }}
    >
      <div className="max-w-2xl mx-auto flex flex-col items-center">
        <p
          ref={phraseRef}
          className="font-editorial italic text-xl sm:text-[26px] text-[#E4E0D8] text-balance leading-[1.45]"
        >
          {PROLOGUE_COPY.openingPhrase}
        </p>

        <h1
          ref={titleRef}
          className="mt-5 font-editorial font-normal text-[44px] sm:text-[68px] md:text-[82px] text-[#F5F2ED] leading-[1.06] tracking-[-0.02em] text-balance"
        >
          {PROLOGUE_COPY.title}
        </h1>

        <p
          ref={subtitleRef}
          className="mt-4 text-[14px] sm:text-[15px] font-medium tracking-[0.06em] text-[#D4B483]"
        >
          {PROLOGUE_COPY.subtitle}
        </p>

        <div ref={actionsRef} className="mt-10 flex flex-col items-center gap-4">
          <button
            type="button"
            tabIndex={visible ? 0 : -1}
            onClick={onBegin}
            className="px-7 py-3.5 text-[12.5px] font-medium tracking-[0.08em] text-[#F5F2ED] border border-[#D4B483]/70 bg-[#08080B]/88 hover:bg-[#D4B483] hover:text-[#08080B] transition-colors duration-300 cursor-pointer whitespace-nowrap min-h-[48px] focus-visible:outline-2 focus-visible:outline-[#D4B483]"
          >
            Começar nossa história
          </button>

          <p className="text-[12px] tracking-[0.04em] text-[#A7A098]">
            Ou role ou deslize para o lado para iniciar
          </p>
        </div>
      </div>
    </section>
  );
};
