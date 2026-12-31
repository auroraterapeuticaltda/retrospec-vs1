import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import { BookOpen, Images, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ChapterConfig } from '../../types/retrospective';

interface ChapterNavigatorProps {
  chapters: ChapterConfig[];
  onOpenOrganizer?: () => void;
}

interface NavDestination {
  id: string;
  label: string;
  index?: string;
  color: string;
  count?: number;
}

/**
 * Navegação compacta para os capítulos no celular:
 * linha fina de progresso no topo + botão discreto na zona natural do polegar.
 */
export function ChapterNavigator({ chapters, onOpenOrganizer }: ChapterNavigatorProps) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState('abertura');
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 110);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 32,
    restDelta: 0.002,
  });

  const destinations: NavDestination[] = [
    { id: 'abertura', label: 'Abertura', color: '#3C7382' },
    ...chapters.map((ch) => ({
      id: ch.id,
      label: ch.title,
      index: ch.indexLabel,
      color: ch.palette.accent,
      count: ch.photoGroups.reduce((acc, g) => acc + g.photos.length, 0),
    })),
    { id: 'encerramento', label: 'Encerramento', color: '#3C7382' },
  ];

  useEffect(() => {
    const ids = ['abertura', ...chapters.map((c) => c.id), 'encerramento'];
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-38% 0px -48% 0px', threshold: 0 },
    );

    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [chapters]);

  const currentDest = destinations.find((d) => d.id === activeId) ?? destinations[0];

  const handleJump = (id: string) => {
    setOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <>
      <motion.div
        aria-hidden="true"
        style={{ scaleX, transformOrigin: '0% 50%', backgroundColor: currentDest.color }}
        className="fixed left-0 right-0 top-0 z-40 h-[3px]"
      />

      <div className="fixed bottom-4 right-4 z-40 pb-safe sm:bottom-6 sm:right-6">
        <motion.button
          layout
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={`Abrir índice dos ${chapters.length} capítulos`}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          className={`inline-flex items-center rounded-full bg-[#FFFDF9]/92 font-medium text-[#2B2420] shadow-paper-lifted backdrop-blur-sm transition-all active:scale-[0.96] ${
            isScrolled
              ? 'h-10 gap-1.5 px-3 text-[11px]'
              : 'min-h-[44px] gap-2 px-4 py-2 text-xs'
          }`}
          style={{ border: '1px solid rgba(43, 36, 32, 0.1)' }}
        >
          <BookOpen
            className={`shrink-0 transition-all ${
              isScrolled ? 'h-3.5 w-3.5' : 'h-3.5 w-3.5'
            }`}
            style={{ color: currentDest.color }}
          />
          {isScrolled ? (
            currentDest.index ? (
              <span className="tabular-nums tracking-wide text-[#2B2420]">
                {currentDest.index}
              </span>
            ) : null
          ) : (
            <span className="max-w-[160px] truncate whitespace-nowrap">
              {currentDest.index ? `${currentDest.index} · ` : ''}
              {currentDest.label}
            </span>
          )}
        </motion.button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-[#1c1512]/45 p-3 sm:items-center sm:p-4"
            onClick={() => setOpen(false)}
          >
            <motion.nav
              aria-label="Capítulos da retrospectiva 2026"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 14 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl bg-[#FFFDF9] p-4 text-[#2B2420] shadow-2xl sm:p-5"
            >
              <div className="mb-2 flex items-center justify-between px-1">
                <p className="font-serif text-base text-[#2B2420]">
                  Capítulos de 2026
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Fechar índice"
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5EFE6] text-[#2B2420]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <ul className="no-scrollbar max-h-[54vh] divide-y divide-[#2B2420]/8 overflow-y-auto">
                {destinations.map((dest) => {
                  const isActive = dest.id === activeId;
                  return (
                    <li key={dest.id}>
                      <button
                        type="button"
                        onClick={() => handleJump(dest.id)}
                        className="flex min-h-[46px] w-full items-center justify-between px-2 py-2 text-left transition-colors"
                      >
                        <span className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-full"
                            style={{ backgroundColor: dest.color }}
                          />
                          <span className="w-5 text-[11px] tabular-nums text-[#6C5F55]">
                            {dest.index ?? ''}
                          </span>
                          <span
                            className="font-serif text-[15px]"
                            style={{
                              color: isActive ? dest.color : '#2B2420',
                              fontWeight: isActive ? 600 : 400,
                            }}
                          >
                            {dest.label}
                          </span>
                        </span>
                        {isActive ? (
                          <span className="text-[11px] font-medium" style={{ color: dest.color }}>
                            Atual
                          </span>
                        ) : typeof dest.count === 'number' && dest.count > 0 ? (
                          <span className="text-[10.5px] tabular-nums text-[#8A7D73]">
                            {dest.count}
                          </span>
                        ) : null}
                      </button>
                    </li>
                  );
                })}
              </ul>

              {onOpenOrganizer && (
                <div className="mt-3 border-t border-[#2B2420]/10 pt-3">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onOpenOrganizer();
                    }}
                    className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl bg-[#F5EFE6] px-4 text-xs font-medium text-[#2B2420] transition-colors hover:bg-[#ECE2D4]"
                  >
                    <Images className="h-3.5 w-3.5 text-[#E05A47]" />
                    <span>Organizar fotos e logo</span>
                  </button>
                </div>
              )}
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
