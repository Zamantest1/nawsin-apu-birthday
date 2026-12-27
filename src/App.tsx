import { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import gsap from 'gsap';
import { StarlightCanvas } from './components/StarlightCanvas';
import { EnvelopeGate } from './components/EnvelopeGate';
import { TopNav } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { ChronicleSection } from './components/ChronicleSection';
import { MilestonesAndNotes } from './components/MilestonesAndNotes';
import { ScrapbookGallery } from './components/ScrapbookGallery';
import { CinemaRoom } from './components/CinemaRoom';
import { CakeFinale } from './components/CakeFinale';
import { ambientAudio } from './utils/audio';

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = ['arrival', 'chronicle', 'notes', 'scrapbook', 'film', 'wish'];

export default function App() {
  const [opened, setOpened] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState('arrival');
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  useEffect(() => {
    if (!opened) return;
    window.scrollTo(0, 0);

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let raf = 0;
    let io: IntersectionObserver | undefined;

    if (!prefersReduced) {
      const lenis = new Lenis({ lerp: 0.085 });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      const tick = (t: number) => {
        lenis.raf(t);
        raf = window.requestAnimationFrame(tick);
      };
      raf = window.requestAnimationFrame(tick);

      io = new IntersectionObserver(
        (entries) => {
          entries
            .filter((e) => e.isIntersecting)
            .forEach((entry, idx) => {
              const el = entry.target as HTMLElement;
              el.style.transitionDelay = `${Math.min(idx, 4) * 90}ms`;
              el.classList.add('in');
              io?.unobserve(el);
              window.setTimeout(() => {
                el.style.transitionDelay = '';
              }, 1200);
            });
        },
        { threshold: 0.1, rootMargin: '0px 0px -6% 0px' }
      );

      document.querySelectorAll<HTMLElement>('.reveal').forEach((el) => {
        if (el.getBoundingClientRect().top > window.innerHeight * 0.92) {
          el.classList.add('pre');
          io?.observe(el);
        }
      });

      window.setTimeout(() => ScrollTrigger.refresh(), 120);
    }

    const onScroll = () => {
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      setProgress(maxScroll > 0 ? window.scrollY / maxScroll : 0);

      const anchor = window.scrollY + window.innerHeight * 0.35;
      for (let i = SECTION_IDS.length - 1; i >= 0; i -= 1) {
        const el = document.getElementById(SECTION_IDS[i]);
        if (el && el.offsetTop <= anchor) {
          setActiveSection(SECTION_IDS[i]);
          break;
        }
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.cancelAnimationFrame(raf);
      lenisRef.current?.destroy();
      lenisRef.current = null;
      io?.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, [opened]);

  const handleOpenLetter = (withMusic: boolean) => {
    setOpened(true);
    if (withMusic) {
      const started = ambientAudio.start();
      setMusicOn(started);
    }
  };

  const handleToggleMusic = () => {
    if (musicOn) {
      ambientAudio.stop();
      setMusicOn(false);
    } else {
      const started = ambientAudio.start();
      setMusicOn(started);
    }
  };

  const handleFilmStart = () => {
    if (musicOn) {
      ambientAudio.stop();
      setMusicOn(false);
    }
  };

  const handleNavigate = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -40 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  if (!opened) {
    return (
      <>
        <StarlightCanvas />
        <div aria-hidden className="film-grain" />
        <EnvelopeGate onOpen={handleOpenLetter} />
      </>
    );
  }

  return (
    <div className="relative min-h-screen bg-night text-ivory">
      <StarlightCanvas />
      <div aria-hidden className="film-grain" />
      <TopNav
        progress={progress}
        activeSection={activeSection}
        musicOn={musicOn}
        onToggleMusic={handleToggleMusic}
        onNavigate={handleNavigate}
      />

      <main className="relative">
        <HeroSection onScrollNext={() => handleNavigate('chronicle')} />
        <ChronicleSection />
        <MilestonesAndNotes />
        <ScrapbookGallery />
        <CinemaRoom onFilmStart={handleFilmStart} />
        <CakeFinale
          onWishMade={() => {
            if (musicOn) ambientAudio.playWishChime();
          }}
        />
      </main>
    </div>
  );
}
