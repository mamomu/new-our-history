import React from 'react';
import { ArrowUp } from 'lucide-react';
import { LETTER_CLOSING, LETTER_PARTS } from '../data/narrative';

interface LetterSanctuaryProps {
  onBackToStart: () => void;
  onJumpToElement: (id: string) => void;
}

export const LetterSanctuary: React.FC<LetterSanctuaryProps> = ({
  onBackToStart,
  onJumpToElement,
}) => {
  return (
    <section
      id="cena-07-carta"
      aria-labelledby="letter-main-title"
      className="relative z-10 min-h-screen px-4 sm:px-10 pt-24 pb-36"
    >
      <div className="relative max-w-3xl mx-auto p-6 sm:p-14 bg-[#08080B]/92 border border-[#F5F2ED]/12 shadow-[0_32px_96px_rgba(0,0,0,0.84)]">
        {/* Minimalist dark reading surface */}
        <header className="pb-12 border-b border-[#F5F2ED]/12">
          <p className="text-[12.5px] font-medium tracking-[0.03em] text-[#D4B483]">
            Cena 07 · A Carta · Para minha futura esposa
          </p>

          <h2
            id="letter-main-title"
            className="mt-4 font-editorial font-normal text-4xl sm:text-5xl lg:text-6xl text-[#F5F2ED] leading-[1.14] tracking-[-0.015em] text-balance"
          >
            Eu sonho
            <br />
            <em className="text-[#D4B483] italic font-normal">com o nosso amanhã.</em>
          </h2>

          <p className="mt-5 text-[15px] sm:text-base text-[#C6C0B8] max-w-[54ch] leading-[1.7] tracking-[0.01em]">
            Palavras da carta que escrevi para você, reunidas em oito partes. Leia no seu ritmo.
          </p>

          {/* Clean editorial index links */}
          <nav
            aria-label="Capítulos da carta"
            className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2.5 pt-6 border-t border-[#F5F2ED]/10"
          >
            {LETTER_PARTS.map((part) => (
              <button
                key={part.id}
                type="button"
                onClick={() => onJumpToElement(part.id)}
                className="group flex items-baseline gap-3 py-1.5 text-left text-sm text-[#E4E0D8] hover:text-[#F5F2ED] transition-colors cursor-pointer"
              >
                <span className="text-xs font-medium tabular-nums tracking-[0.06em] text-[#D4B483] shrink-0">
                  {part.number}.
                </span>
                <span className="truncate group-hover:underline underline-offset-4 decoration-[#D4B483]/70">
                  {part.title}
                </span>
              </button>
            ))}
          </nav>
        </header>

        {/* Eight complete letter chapters */}
        <div className="divide-y divide-[#F5F2ED]/10">
          {LETTER_PARTS.map((part) => (
            <article
              key={part.id}
              id={part.id}
              className="py-14 sm:py-16 scroll-mt-24 letter-part-reveal"
            >
              <div className="flex items-baseline gap-2.5 mb-6">
                <span className="text-[13px] font-medium tabular-nums tracking-[0.06em] text-[#D4B483]">
                  {part.number}
                </span>
                <span aria-hidden="true" className="text-[#F5F2ED]/30">
                  /
                </span>
                <span className="text-[12.5px] tabular-nums tracking-[0.06em] text-[#A7A098]">
                  08
                </span>
              </div>

              <h3 className="font-editorial font-normal text-3xl sm:text-[36px] text-[#F5F2ED] leading-[1.2] tracking-[-0.012em] text-balance mb-8">
                {part.title}
              </h3>

              <div className="space-y-5">
                {part.body.map((paragraph, pIdx) => {
                  const isShortEmphasis = paragraph.length < 95;
                  return (
                    <p
                      key={pIdx}
                      className={
                        isShortEmphasis
                          ? 'font-editorial italic text-2xl sm:text-[26px] leading-[1.42] text-[#F5F2ED] py-2 text-balance'
                          : 'text-[15.5px] sm:text-[16.5px] leading-[1.85] tracking-[0.01em] text-[#E4E0D8] max-w-[65ch]'
                      }
                    >
                      {paragraph}
                    </p>
                  );
                })}
              </div>
            </article>
          ))}
        </div>

        {/* Final closing & signature */}
        <footer className="pt-16 pb-8 border-t border-[#D4B483]/30 text-center sm:text-left">
          <p className="text-[15px] sm:text-base text-[#E4E0D8] leading-[1.7] tracking-[0.01em]">
            {LETTER_CLOSING.dedication}
          </p>
          <p className="mt-4 font-editorial font-normal text-3xl sm:text-4xl text-[#F5F2ED] leading-[1.2] text-balance">
            {LETTER_CLOSING.dream}{' '}
            <em className="italic font-normal text-[#D4B483]">{LETTER_CLOSING.dreamEmphasis}</em>
          </p>

          <div className="mt-10 pt-8 border-t border-[#F5F2ED]/12">
            <p className="font-editorial italic text-2xl sm:text-3xl text-[#F5F2ED]">
              “{LETTER_CLOSING.signature}”
            </p>
            <p className="mt-2 text-sm text-[#A7A098]">
              {LETTER_CLOSING.subsignature}
            </p>
          </div>

          <div className="mt-12 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={onBackToStart}
              className="inline-flex items-center gap-2.5 px-6 py-3 text-[12.5px] font-medium tracking-[0.04em] text-[#F5F2ED] border border-[#D4B483]/60 hover:bg-[#D4B483] hover:text-[#08080B] transition-colors cursor-pointer min-h-[44px] whitespace-nowrap"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Voltar ao começo</span>
            </button>

            <button
              type="button"
              onClick={() => onJumpToElement('cena-07-carta')}
              className="text-[13px] font-medium tracking-[0.02em] text-[#C6C0B8] hover:text-[#D4B483] transition-colors cursor-pointer min-h-[44px] whitespace-nowrap"
            >
              Topo da carta ↑
            </button>
          </div>
        </footer>
      </div>
    </section>
  );
};
