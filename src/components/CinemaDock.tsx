import React from 'react';
import {
  Eye,
  List,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { LETTER_PARTS, StoryChapter } from '../data/narrative';

interface CinemaDockProps {
  chapters: StoryChapter[];
  activeIndex: number;
  scrollProgress: number;
  soundOn: boolean;
  hudCollapsed: boolean;
  cinemaMode: boolean;
  prologueOpen?: boolean;
  indexOpen: boolean;
  onToggleSound: () => void;
  onToggleHud: () => void;
  onToggleIndex: (open: boolean) => void;
  onSelectChapter: (index: number) => void;
  onGoToLetter: (partId?: string) => void;
  onReturnToStart: () => void;
  onReplayScene: () => void;
}

export const CinemaDock: React.FC<CinemaDockProps> = ({
  chapters,
  activeIndex,
  scrollProgress,
  soundOn,
  cinemaMode,
  prologueOpen = false,
  indexOpen,
  onToggleSound,
  onToggleIndex,
  onSelectChapter,
  onGoToLetter,
  onReturnToStart,
  onReplayScene,
}) => {
  const current = chapters[activeIndex] ?? chapters[0];
  const formattedIndex = String(activeIndex).padStart(2, '0');
  const formattedTotal = String(chapters.length - 1).padStart(2, '0');
  const hideChrome = cinemaMode || prologueOpen;

  const groupedActs = chapters.reduce<Record<string, StoryChapter[]>>((acc, ch) => {
    if (!acc[ch.act]) acc[ch.act] = [];
    acc[ch.act].push(ch);
    return acc;
  }, {});

  return (
    <>
      {/* Strict 3-Zone Editorial Top Bar — featherweight fade, zero heavy borders, zero bottom clutter */}
      <header
        className={`fixed top-0 inset-x-0 z-20 transition-opacity duration-500 ${
          hideChrome ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        <div className="h-[2px] w-full bg-[#F5F2ED]/10">
          <div
            className="h-full bg-[#D4B483] transition-transform duration-150 origin-left"
            style={{ transform: `scaleX(${Math.min(1, Math.max(0, scrollProgress))})` }}
          />
        </div>

        <div className="flex items-center justify-between gap-4 sm:gap-8 px-4 sm:px-10 lg:px-14 h-16 bg-gradient-to-b from-[#08080B]/88 via-[#08080B]/46 to-transparent">
          {/* Zone 1: Signature "nós" wordmark + 4-pointed gold star */}
          <button
            type="button"
            onClick={onReturnToStart}
            aria-label="Voltar ao começo — nós"
            className="inline-flex items-start gap-1.5 font-editorial font-normal text-[28px] sm:text-[34px] leading-none tracking-[-0.03em] text-[#F5F2ED] hover:text-[#D4B483] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>nós</span>
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="w-2.5 h-2.5 mt-1 text-[#D4B483] fill-current shrink-0"
            >
              <path d="M12 1l2.8 8.2L23 12l-8.2 2.8L12 23l-2.8-8.2L1 12l8.2-2.8z" />
            </svg>
          </button>

          {/* Zone 2: Clean single-line chapter anchors */}
          <nav
            aria-label="Atalhos da narrativa"
            className="hidden lg:flex items-center gap-7 text-[13px] font-medium tracking-[0.01em] text-[#C6C0B8]"
          >
            <button
              type="button"
              onClick={() => onSelectChapter(1)}
              className="hover:text-[#F5F2ED] hover:underline underline-offset-4 decoration-[#D4B483]/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Dois emos
            </button>
            <button
              type="button"
              onClick={() => onSelectChapter(8)}
              className="hover:text-[#F5F2ED] hover:underline underline-offset-4 decoration-[#D4B483]/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reencontro
            </button>
            <button
              type="button"
              onClick={() => onSelectChapter(10)}
              className="hover:text-[#F5F2ED] hover:underline underline-offset-4 decoration-[#D4B483]/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Alianças
            </button>
            <button
              type="button"
              onClick={() => onSelectChapter(11)}
              className="hover:text-[#F5F2ED] hover:underline underline-offset-4 decoration-[#D4B483]/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Família
            </button>
            <button
              type="button"
              onClick={() => onGoToLetter()}
              className="hover:text-[#D4B483] hover:underline underline-offset-4 decoration-[#D4B483]/70 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              A Carta
            </button>
          </nav>

          {/* Zone 3: Sound, Clean 3D View & Chapters Index */}
          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              aria-pressed={soundOn}
              title={
                soundOn
                  ? 'Silenciar música Mother Tongue'
                  : 'Tocar música Mother Tongue'
              }
              aria-label={
                soundOn
                  ? 'Silenciar música Mother Tongue'
                  : 'Tocar música Mother Tongue'
              }
              className={`inline-flex items-center gap-1.5 py-2 px-1 text-[12.5px] font-medium tracking-[0.02em] transition-colors cursor-pointer min-h-[40px] whitespace-nowrap ${
                soundOn ? 'text-[#D4B483]' : 'text-[#C6C0B8] hover:text-[#F5F2ED]'
              }`}
            >
              {soundOn ? (
                <Volume2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{soundOn ? 'Mother Tongue' : 'Som'}</span>
            </button>

            <button
              type="button"
              onClick={onReplayScene}
              title="Observar cena 3D sem textos"
              aria-label="Observar cena 3D sem textos"
              className="inline-flex items-center gap-1.5 py-2 px-1 text-[12.5px] font-medium tracking-[0.02em] text-[#C6C0B8] hover:text-[#D4B483] transition-colors cursor-pointer min-h-[40px] whitespace-nowrap"
            >
              <Eye className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
              <span className="hidden xl:inline">Tela limpa</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleIndex(true)}
              aria-label={`Abrir capítulos (${activeIndex === 0 ? 'Prólogo' : `${formattedIndex} de ${formattedTotal}`})`}
              className="inline-flex items-center gap-2 py-2 px-1 text-[13px] font-medium tracking-[0.01em] text-[#F5F2ED] border-b border-[#D4B483]/45 hover:border-[#D4B483] hover:text-[#D4B483] transition-colors cursor-pointer min-h-[40px] whitespace-nowrap shrink-0"
            >
              <List className="w-3.5 h-3.5 text-[#D4B483]" aria-hidden="true" />
              <span>Capítulos</span>
              <span className="text-[11.5px] tabular-nums text-[#D4B483]/90">
                {activeIndex === 0 ? '·' : `${formattedIndex}/${formattedTotal}`}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Cinema Replay Exit Cue */}
      {cinemaMode && !prologueOpen && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-30 text-center px-4">
          <p className="font-editorial italic text-xl sm:text-2xl text-[#F5F2ED] drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
            {current.label}
          </p>
          <button
            type="button"
            onClick={onReplayScene}
            className="mt-3 px-5 py-2.5 text-[12.5px] font-medium tracking-[0.04em] text-[#D4B483] border border-[#D4B483]/55 bg-[#08080B]/88 hover:bg-[#D4B483] hover:text-[#08080B] transition-colors cursor-pointer min-h-[44px] whitespace-nowrap"
          >
            Retornar à leitura
          </button>
        </div>
      )}

      {/* Clean Editorial Chapter & Letter Index Drawer */}
      {indexOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-index-title"
          className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-8 bg-[#08080B]/95"
        >
          <div className="w-full max-w-4xl max-h-[90svh] overflow-y-auto bg-[#0c0c10] border border-[#F5F2ED]/14 p-6 sm:p-10 shadow-[0_32px_96px_rgba(0,0,0,0.88)]">
            <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#F5F2ED]/12">
              <div>
                <p className="text-[12.5px] font-medium tracking-[0.03em] text-[#D4B483]">
                  Cada volta nos trouxe até aqui
                </p>
                <h2
                  id="drawer-index-title"
                  className="mt-1.5 font-editorial font-normal text-3xl sm:text-4xl text-[#F5F2ED] leading-[1.16]"
                >
                  Nossa história.
                </h2>
              </div>

              <button
                type="button"
                onClick={() => onToggleIndex(false)}
                aria-label="Fechar índice de capítulos"
                className="p-2.5 text-[#F5F2ED] hover:text-[#D4B483] border border-[#F5F2ED]/20 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-7 grid grid-cols-1 md:grid-cols-2 gap-7">
              {Object.entries(groupedActs).map(([act, items]) => (
                <section key={act}>
                  <h3 className="text-[12px] font-medium tracking-[0.04em] text-[#A7A098] mb-2.5">
                    {act}
                  </h3>
                  <div className="divide-y divide-[#F5F2ED]/10">
                    {items.map((ch) => {
                      const isActive = ch.index === activeIndex;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => {
                            onToggleIndex(false);
                            onSelectChapter(ch.index);
                          }}
                          className={`w-full flex items-baseline gap-3 py-3 text-left transition-colors cursor-pointer min-h-[44px] ${
                            isActive
                              ? 'text-[#D4B483] font-medium'
                              : 'text-[#DEDAD3] hover:text-[#F5F2ED]'
                          }`}
                        >
                          <span className="text-xs tabular-nums tracking-[0.06em] text-[#D4B483] shrink-0">
                            {String(ch.index).padStart(2, '0')}
                          </span>
                          <span className="text-sm truncate">{ch.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-[#F5F2ED]/12">
              <h3 className="text-[12.5px] font-medium tracking-[0.03em] text-[#D4B483] mb-3">
                A Carta Completa (8 Partes)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1">
                {LETTER_PARTS.map((part) => (
                  <button
                    key={part.id}
                    type="button"
                    onClick={() => {
                      onToggleIndex(false);
                      onGoToLetter(part.id);
                    }}
                    className="flex items-baseline gap-2.5 py-2 text-left text-xs sm:text-sm text-[#DEDAD3] hover:text-[#D4B483] transition-colors cursor-pointer min-h-[40px]"
                  >
                    <span className="tabular-nums text-[#D4B483] shrink-0">
                      {part.number}.
                    </span>
                    <span className="truncate">{part.title}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-8 pt-5 border-t border-[#F5F2ED]/12 flex flex-wrap items-center justify-between gap-4">
              <p className="text-xs text-[#A7A098]">
                Deslize para os lados ou use as setas para navegar entre cenas.
              </p>
              <button
                type="button"
                onClick={() => {
                  onToggleIndex(false);
                  onGoToLetter();
                }}
                className="px-5 py-2.5 text-[12.5px] font-medium tracking-[0.04em] text-[#D4B483] border border-[#D4B483]/55 hover:bg-[#D4B483] hover:text-[#08080B] transition-colors cursor-pointer min-h-[44px] whitespace-nowrap"
              >
                Ir para A Carta
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
