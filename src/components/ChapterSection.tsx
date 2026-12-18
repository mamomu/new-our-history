import React from 'react';
import { ArrowRight } from 'lucide-react';
import { StoryChapter } from '../data/narrative';

interface ChapterSectionProps {
  chapter: StoryChapter;
  nextChapterLabel?: string;
  onNextChapter: () => void;
  isLastChapter: boolean;
}

export const ChapterSection: React.FC<ChapterSectionProps> = ({
  chapter,
  nextChapterLabel,
  onNextChapter,
  isLastChapter,
}) => {
  const alignRight =
    chapter.scene === 'messages' ||
    chapter.scene === 'trust' ||
    chapter.scene === 'family' ||
    chapter.scene === 'daughter';

  const chapterNum = String(chapter.index).padStart(2, '0');

  return (
    <section
      id={`capitulo-${chapter.index}`}
      data-chapter-index={chapter.index}
      aria-labelledby={`title-${chapter.id}`}
      className="relative z-10 min-h-[122svh] flex items-end lg:items-center"
    >
      {/* Featherweight atmospheric contrast scrim — zero visible card box edges */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 lg:hidden"
        style={{
          background:
            'linear-gradient(to top, rgba(8,8,11,0.94) 0%, rgba(8,8,11,0.78) 42%, rgba(8,8,11,0.22) 68%, rgba(8,8,11,0) 88%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:block absolute inset-0"
        style={{
          background: alignRight
            ? 'linear-gradient(to left, rgba(8,8,11,0.88) 0%, rgba(8,8,11,0.68) 34%, rgba(8,8,11,0.18) 54%, rgba(8,8,11,0) 70%)'
            : 'linear-gradient(to right, rgba(8,8,11,0.88) 0%, rgba(8,8,11,0.68) 34%, rgba(8,8,11,0.18) 54%, rgba(8,8,11,0) 70%)',
        }}
      />

      <div
        className={`relative w-full max-w-[1360px] mx-auto px-5 sm:px-10 lg:px-16 pt-[44svh] lg:pt-28 pb-12 sm:pb-16 lg:py-28 flex ${
          alignRight ? 'lg:justify-end' : 'lg:justify-start'
        }`}
      >
        <article className="chapter-copy-block w-full max-w-[460px]">
          {/* Quiet natural-case chapter index */}
          <p className="ch-kicker flex items-center gap-2 text-[12.5px] font-medium tracking-[0.03em] text-[#B7B0A6]">
            <span className="tabular-nums text-[#D4B483]">{chapterNum}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">
              {(chapter.era.charAt(0).toUpperCase() + chapter.era.slice(1).toLowerCase()).replace(
                /jéssica/g,
                'Jéssica',
              )}
            </span>
          </p>

          <div
            aria-hidden="true"
            className="ch-rule mt-3 h-px w-12 bg-[#D4B483]/65 origin-left"
          />

          {/* Sculpted Editorial Display Title */}
          <h2
            id={`title-${chapter.id}`}
            className="ch-title mt-5 font-editorial font-normal text-[32px] sm:text-[38px] lg:text-[44px] text-[#F5F2ED] leading-[1.16] tracking-[-0.014em] text-balance drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)]"
          >
            {chapter.titleLines.map((line, i) => (
              <React.Fragment key={i}>
                {line}
                <br />
              </React.Fragment>
            ))}
            <em className="italic font-normal text-[#D4B483]">{chapter.emphasisLine}</em>
          </h2>

          {/* Readable Manrope narrative prose with dark-mode optical compensation */}
          <div className="ch-body mt-5 space-y-3.5">
            {chapter.text.map((paragraph, pIdx) => (
              <p
                key={pIdx}
                className="text-[15px] sm:text-[16px] leading-[1.74] tracking-[0.01em] text-[#E4E0D8] max-w-[46ch]"
              >
                {paragraph}
              </p>
            ))}
          </div>

          {/* Poetic quote & understated natural-case continuation link */}
          <div className="ch-quote mt-6 pt-5 border-t border-[#F5F2ED]/12">
            <blockquote className="font-editorial italic text-[19px] sm:text-[21px] text-[#F5F2ED]/95 leading-[1.42] text-balance">
              “{chapter.quote}”
            </blockquote>

            <div className="mt-5 flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={onNextChapter}
                className="group inline-flex items-center gap-2 py-2 text-[13px] font-medium tracking-[0.02em] text-[#D4B483] hover:text-[#F5F2ED] transition-colors duration-200 cursor-pointer min-h-[44px] whitespace-nowrap"
              >
                <span className="border-b border-[#D4B483]/45 pb-0.5 group-hover:border-[#F5F2ED] transition-colors">
                  {isLastChapter
                    ? 'Ler a carta completa'
                    : nextChapterLabel
                      ? `Seguir · ${nextChapterLabel}`
                      : 'Continuar'}
                </span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
};
