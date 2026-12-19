import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ambientSound } from './audio/ambientSound';
import { ChapterSection } from './components/ChapterSection';
import { CinemaDock } from './components/CinemaDock';
import { FilmGrainCanvas } from './components/FilmGrainCanvas';
import { LetterSanctuary } from './components/LetterSanctuary';
import { PrologueCurtain } from './components/PrologueCurtain';
import { STORY_CHAPTERS } from './data/narrative';
import { CinematicStage } from './three/CinematicStage';
import { detectGraphicsCapability } from './three/gpuDetect';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const capability = useMemo(() => detectGraphicsCapability(), []);

  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false,
  );
  const [showPrologue, setShowPrologue] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [soundOn, setSoundOn] = useState(false);
  const [hudCollapsed, setHudCollapsed] = useState(false);
  const [cinemaMode, setCinemaMode] = useState(false);
  const [indexOpen, setIndexOpen] = useState(false);

  const sceneCursorRef = useRef(0);
  const cinemaPreviewRef = useRef(false);
  const lenisRef = useRef<Lenis | null>(null);
  const storyRootRef = useRef<HTMLDivElement>(null);
  const anchorsRef = useRef<number[]>([]);
  const lastChapterRef = useRef(0);
  const cinemaTimerRef = useRef<number | null>(null);
  const swipeResetTimerRef = useRef<number | null>(null);
  const slideTrailRef = useRef({ impulse: 0, dir: 1 });
  const touchSwipeRef = useRef<{
    x: number;
    y: number;
    lastX: number;
    time: number;
    locked: 'h' | 'v' | null;
    startedInLetter: boolean;
  } | null>(null);

  useEffect(() => {
    cinemaPreviewRef.current = cinemaMode;
  }, [cinemaMode]);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    ambientSound.warmup();
    const onVis = () => ambientSound.syncVisibility();
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const measureAnchors = useCallback(() => {
    const anchors: number[] = [];
    STORY_CHAPTERS.forEach((ch, idx) => {
      const el = document.getElementById(`capitulo-${ch.index}`);
      if (el) {
        anchors.push(idx === 0 ? 0 : el.offsetTop);
      }
    });
    const letterEl = document.getElementById('cena-07-carta');
    if (letterEl) {
      anchors.push(letterEl.offsetTop);
    }
    anchorsRef.current = anchors;
  }, []);

  const syncFromScroll = useCallback((scrollY: number) => {
    const anchors = anchorsRef.current;
    if (anchors.length >= 2) {
      if (scrollY <= anchors[0]) {
        sceneCursorRef.current = 0;
      } else if (scrollY >= anchors[anchors.length - 1]) {
        sceneCursorRef.current = anchors.length - 1;
      } else {
        let i = 0;
        while (i < anchors.length - 2 && scrollY > anchors[i + 1]) {
          i++;
        }
        const span = Math.max(1, anchors[i + 1] - anchors[i]);
        const frac = (scrollY - anchors[i]) / span;
        sceneCursorRef.current = i + frac;
      }

      const lookAhead = scrollY + window.innerHeight * 0.34;
      let nextActive = 0;
      for (let i = 0; i < STORY_CHAPTERS.length; i++) {
        if (lookAhead >= (anchors[i] ?? 0)) {
          nextActive = i;
        }
      }

      if (nextActive !== lastChapterRef.current) {
        lastChapterRef.current = nextActive;
        setActiveIndex(nextActive);
      }
    }

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const progress = Math.min(1, Math.max(0, scrollY / maxScroll));
    setScrollProgress(progress);

    if (scrollY > 72) {
      setShowPrologue((prev) => (prev ? false : prev));
    }
  }, []);

  useEffect(() => {
    measureAnchors();
    syncFromScroll(window.scrollY);

    const lenis = new Lenis({
      lerp: reducedMotion ? 1 : 0.088,
      smoothWheel: !reducedMotion,
      touchMultiplier: 1.15,
    });
    lenisRef.current = lenis;

    const handleLenisScroll = ({ scroll }: { scroll: number }) => {
      ScrollTrigger.update();
      syncFromScroll(scroll);
    };
    lenis.on('scroll', handleLenisScroll);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const handleResize = () => {
      measureAnchors();
      ScrollTrigger.refresh();
      syncFromScroll(window.scrollY);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    document.fonts?.ready.then(handleResize).catch(() => {});

    let ro: ResizeObserver | null = null;
    if (storyRootRef.current && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        measureAnchors();
      });
      ro.observe(storyRootRef.current);
    }

    const ctx = gsap.context(() => {
      if (!reducedMotion) {
        const sections = gsap.utils.toArray<HTMLElement>('[data-chapter-index]');
        sections.forEach((section, idx) => {
          const block = section.querySelector('.chapter-copy-block');
          const kickers = section.querySelectorAll('.ch-kicker');
          const rule = section.querySelector('.ch-rule');
          const title = section.querySelector('.ch-title');
          const body = section.querySelector('.ch-body');
          const quote = section.querySelector('.ch-quote');

          if (!block) return;

          // Non-overlapping single-chapter focus window: clean staggered entrance -> plateau -> exit
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: idx === 0 ? 'top top' : 'top 52%',
              end: 'bottom 48%',
              scrub: 0.35,
            },
          });

          if (idx > 0) {
            // Crisp entrance (0.0 -> 0.22)
            tl.fromTo(
              kickers,
              { opacity: 0, y: 16 },
              { opacity: 1, y: 0, duration: 0.12, ease: 'power2.out' },
              0,
            )
              .fromTo(
                rule,
                { scaleX: 0, opacity: 0 },
                { scaleX: 1, opacity: 1, duration: 0.14, ease: 'power2.out' },
                0.02,
              )
              .fromTo(
                title,
                { opacity: 0, y: 24 },
                { opacity: 1, y: 0, duration: 0.16, ease: 'power2.out' },
                0.04,
              )
              .fromTo(
                body,
                { opacity: 0, y: 20 },
                { opacity: 1, y: 0, duration: 0.16, ease: 'power2.out' },
                0.07,
              )
              .fromTo(
                quote,
                { opacity: 0, y: 16 },
                { opacity: 1, y: 0, duration: 0.14, ease: 'power2.out' },
                0.1,
              );
          }

          // Steady full-contrast plateau (0.24 -> 0.76), then clean exit (0.76 -> 1.0)
          tl.to(
            kickers,
            { opacity: 0, y: -16, duration: 0.16, ease: 'power2.in' },
            0.76,
          )
            .to(
              rule,
              { scaleX: 0, opacity: 0, duration: 0.16, ease: 'power2.in' },
              0.77,
            )
            .to(
              title,
              { opacity: 0, y: -22, duration: 0.18, ease: 'power2.in' },
              0.78,
            )
            .to(
              body,
              { opacity: 0, y: -18, duration: 0.18, ease: 'power2.in' },
              0.8,
            )
            .to(
              quote,
              { opacity: 0, y: -14, duration: 0.16, ease: 'power2.in' },
              0.82,
            )
            .to({}, { duration: 0.02 }, 0.98);
        });

        const letterParts = gsap.utils.toArray<HTMLElement>('.letter-part-reveal');
        letterParts.forEach((part) => {
          gsap.fromTo(
            part,
            { opacity: 0.15, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.85,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: part,
                start: 'top 90%',
                toggleActions: 'play none none reverse',
              },
            },
          );
        });
      }
    }, storyRootRef);

    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', handleResize);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.off('scroll', handleLenisScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [measureAnchors, reducedMotion, syncFromScroll]);

  const scrollToTarget = useCallback(
    (target: string | number, durationOverride?: number) => {
      const targetDur = durationOverride ?? 1.35;
      if (lenisRef.current) {
        lenisRef.current.scrollTo(target, {
          offset: typeof target === 'string' && target.startsWith('#parte-') ? -72 : 0,
          duration: reducedMotion ? 0 : targetDur,
          easing: (t: number) => 1 - Math.pow(1 - t, 3),
        });
      } else if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: reducedMotion ? 'auto' : 'smooth' });
      } else {
        document.querySelector(target)?.scrollIntoView({
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [reducedMotion],
  );

  const handleSelectChapter = useCallback(
    (index: number, fromSwipe = false) => {
      setShowPrologue(false);
      setCinemaMode(false);
      const clamped = Math.max(0, Math.min(STORY_CHAPTERS.length - 1, index));
      scrollToTarget(`#capitulo-${clamped}`, fromSwipe ? 0.95 : 1.35);
    },
    [scrollToTarget],
  );

  const handleBeginStory = useCallback(async () => {
    setShowPrologue(false);
    try {
      const enabled = await ambientSound.enable();
      setSoundOn(enabled);
    } catch {
      // Optional audio
    }
    window.setTimeout(() => {
      scrollToTarget('#capitulo-1');
    }, 140);
  }, [scrollToTarget]);

  const handleToggleSound = useCallback(async () => {
    try {
      const nextState = await ambientSound.toggle();
      setSoundOn(nextState);
    } catch {
      setSoundOn(false);
    }
  }, []);

  const handleGoToLetter = useCallback(
    (partId?: string) => {
      setShowPrologue(false);
      setCinemaMode(false);
      scrollToTarget(partId ? `#${partId}` : '#cena-07-carta');
    },
    [scrollToTarget],
  );

  const handleReturnToStart = useCallback(() => {
    setCinemaMode(false);
    scrollToTarget(0);
    window.setTimeout(() => {
      setShowPrologue(true);
    }, 520);
  }, [scrollToTarget]);

  const handleReplayScene = useCallback(() => {
    if (cinemaTimerRef.current) {
      window.clearTimeout(cinemaTimerRef.current);
      cinemaTimerRef.current = null;
    }

    setCinemaMode((prev) => {
      const next = !prev;
      if (next && !reducedMotion) {
        cinemaTimerRef.current = window.setTimeout(() => {
          setCinemaMode(false);
        }, 5500);
      }
      return next;
    });
  }, [reducedMotion]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        (e.target instanceof HTMLElement &&
          e.target.closest('input, textarea, select'))
      ) {
        return;
      }

      if (e.key === 'Escape') {
        if (indexOpen) setIndexOpen(false);
        else if (cinemaMode) setCinemaMode(false);
        return;
      }

      if (indexOpen || showPrologue) return;

      if (e.key === 'h' || e.key === 'H') {
        setHudCollapsed((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (activeIndex < STORY_CHAPTERS.length - 1) {
          handleSelectChapter(activeIndex + 1);
        } else {
          handleGoToLetter();
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSelectChapter(Math.max(0, activeIndex - 1));
      } else if (e.key === 'Home') {
        e.preventDefault();
        handleReturnToStart();
      } else if (e.key === 'End') {
        e.preventDefault();
        handleGoToLetter();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeIndex,
    cinemaMode,
    handleGoToLetter,
    handleReturnToStart,
    handleSelectChapter,
    indexOpen,
    showPrologue,
  ]);

  const resetSwipeTransform = useCallback((exitDir: -1 | 0 | 1) => {
    const el = storyRootRef.current;
    if (!el) return;
    if (swipeResetTimerRef.current) {
      window.clearTimeout(swipeResetTimerRef.current);
      swipeResetTimerRef.current = null;
    }

    el.style.transition = 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease';
    if (exitDir === 0) {
      el.style.transform = 'translate3d(0, 0, 0)';
      el.style.opacity = '';
    } else {
      el.style.transform = `translate3d(${exitDir * 36}px, 0, 0)`;
      el.style.opacity = '0.25';
    }

    swipeResetTimerRef.current = window.setTimeout(() => {
      if (!storyRootRef.current) return;
      storyRootRef.current.style.transition = 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease';
      storyRootRef.current.style.transform = 'translate3d(0, 0, 0)';
      storyRootRef.current.style.opacity = '';
      swipeResetTimerRef.current = window.setTimeout(() => {
        if (!storyRootRef.current) return;
        storyRootRef.current.style.transition = '';
        storyRootRef.current.style.transform = '';
      }, 290);
    }, exitDir === 0 ? 10 : 180);
  }, []);

  return (
    <div
      className="relative min-h-screen overflow-x-hidden bg-[#08080B] text-[#F5F2ED] selection:bg-[#D4B483]/25"
      style={{ touchAction: 'pan-y' }}
      onTouchStart={(e) => {
        if (
          indexOpen ||
          e.touches.length !== 1 ||
          (e.target instanceof HTMLElement &&
            e.target.closest('button, a, input, textarea, select'))
        ) {
          touchSwipeRef.current = null;
          return;
        }
        const t = e.touches[0];
        const inLetter = Boolean(
          e.target instanceof HTMLElement && e.target.closest('#cena-07-carta'),
        );
        if (swipeResetTimerRef.current) {
          window.clearTimeout(swipeResetTimerRef.current);
          swipeResetTimerRef.current = null;
        }
        touchSwipeRef.current = {
          x: t.clientX,
          y: t.clientY,
          lastX: t.clientX,
          time: performance.now(),
          locked: null,
          startedInLetter: inLetter,
        };
      }}
      onTouchMove={(e) => {
        const swipe = touchSwipeRef.current;
        if (!swipe || indexOpen || e.touches.length !== 1) return;

        const t = e.touches[0];
        const dx = t.clientX - swipe.x;
        const dy = t.clientY - swipe.y;
        swipe.lastX = t.clientX;

        if (swipe.locked === null) {
          if (Math.hypot(dx, dy) < 10) return;
          if (Math.abs(dx) > Math.abs(dy) * 1.15) {
            swipe.locked = 'h';
          } else {
            swipe.locked = 'v';
            return;
          }
        }

        if (swipe.locked === 'h') {
          slideTrailRef.current.dir = dx < 0 ? -1 : 1;
          slideTrailRef.current.impulse = Math.max(
            slideTrailRef.current.impulse,
            Math.min(0.85, Math.abs(dx) / 90),
          );
          if (!showPrologue && !reducedMotion && storyRootRef.current) {
            const resisted = Math.sign(dx) * Math.min(72, Math.abs(dx) * 0.42);
            storyRootRef.current.style.transition = 'none';
            storyRootRef.current.style.transform = `translate3d(${resisted}px, 0, 0)`;
            storyRootRef.current.style.opacity = String(
              Math.max(0.58, 1 - Math.abs(resisted) / 160),
            );
          }
        }
      }}
      onTouchCancel={() => {
        if (touchSwipeRef.current?.locked === 'h') {
          resetSwipeTransform(0);
        }
        touchSwipeRef.current = null;
      }}
      onTouchEnd={(e) => {
        const swipe = touchSwipeRef.current;
        touchSwipeRef.current = null;
        if (!swipe || indexOpen) return;

        const changed = e.changedTouches[0];
        const endX = changed ? changed.clientX : swipe.lastX;
        const endY = changed ? changed.clientY : swipe.y;
        const dx = endX - swipe.x;
        const dy = endY - swipe.y;
        const dt = performance.now() - swipe.time;

        const horizontalIntent =
          swipe.locked === 'h' || Math.abs(dx) > Math.abs(dy) * 1.25;
        const passedThreshold =
          Math.abs(dx) > 42 || (Math.abs(dx) > 26 && dt < 340);

        if (!horizontalIntent || !passedThreshold) {
          if (swipe.locked === 'h') resetSwipeTransform(0);
          return;
        }

        if (dx < 0) {
          // Slide left -> advance to next scene
          slideTrailRef.current = { impulse: 1.0, dir: -1 };
          if (showPrologue) {
            handleBeginStory();
            return;
          }
          if (swipe.startedInLetter) {
            resetSwipeTransform(0);
            return;
          }
          resetSwipeTransform(-1);
          if (activeIndex < STORY_CHAPTERS.length - 1) {
            handleSelectChapter(activeIndex + 1, true);
          } else {
            handleGoToLetter();
          }
        } else {
          // Slide right -> return to previous scene
          slideTrailRef.current = { impulse: 1.0, dir: 1 };
          if (showPrologue) return;
          resetSwipeTransform(1);
          if (swipe.startedInLetter) {
            handleSelectChapter(STORY_CHAPTERS.length - 1, true);
          } else if (activeIndex > 0) {
            handleSelectChapter(activeIndex - 1, true);
          } else {
            handleReturnToStart();
          }
        }
      }}
    >
      <CinematicStage
        sceneCursorRef={sceneCursorRef}
        cinemaPreviewRef={cinemaPreviewRef}
        slideTrailRef={slideTrailRef}
        capability={capability}
        reducedMotion={reducedMotion}
      />

      <FilmGrainCanvas reducedMotion={reducedMotion} />

      <PrologueCurtain
        visible={showPrologue}
        reducedMotion={reducedMotion}
        onBegin={handleBeginStory}
      />

      <CinemaDock
        chapters={STORY_CHAPTERS}
        activeIndex={activeIndex}
        scrollProgress={scrollProgress}
        soundOn={soundOn}
        hudCollapsed={hudCollapsed}
        cinemaMode={cinemaMode}
        prologueOpen={showPrologue}
        indexOpen={indexOpen}
        onToggleSound={handleToggleSound}
        onToggleHud={() => setHudCollapsed((prev) => !prev)}
        onToggleIndex={setIndexOpen}
        onSelectChapter={handleSelectChapter}
        onGoToLetter={handleGoToLetter}
        onReturnToStart={handleReturnToStart}
        onReplayScene={handleReplayScene}
      />

      <main
        ref={storyRootRef}
        className={`relative z-10 transition-opacity duration-700 ${
          cinemaMode || showPrologue ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      >
        {STORY_CHAPTERS.map((chapter, idx) => {
          const isLast = idx === STORY_CHAPTERS.length - 1;
          const nextChapter = STORY_CHAPTERS[idx + 1];

          return (
            <ChapterSection
              key={chapter.id}
              chapter={chapter}
              nextChapterLabel={nextChapter?.label}
              isLastChapter={isLast}
              onNextChapter={() => {
                if (isLast) handleGoToLetter();
                else handleSelectChapter(idx + 1);
              }}
            />
          );
        })}

        <LetterSanctuary
          onBackToStart={handleReturnToStart}
          onJumpToElement={(id) => scrollToTarget(`#${id}`)}
        />
      </main>
    </div>
  );
}
