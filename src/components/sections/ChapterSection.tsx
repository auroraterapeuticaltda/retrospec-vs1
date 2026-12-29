import { motion } from 'motion/react';
import type { ChapterConfig, PhotoItem } from '../../types/retrospective';
import { PhotoCompositions } from '../media/PhotoCompositions';
import { VideoMemoryCard } from '../media/VideoMemoryCard';

interface ChapterSectionProps {
  chapter: ChapterConfig;
  prevColor: string;
  nextColor: string;
  onSelectPhoto: (photo: PhotoItem) => void;
}

/**
 * Converte hex em rgba para criar sobreposições realmente transparentes
 * que se cruzam entre capítulos sem nenhuma linha ou emenda visível.
 */
function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const value =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(value, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function ChapterSection({
  chapter,
  prevColor,
  nextColor,
  onSelectPhoto,
}: ChapterSectionProps) {
  const { palette } = chapter;
  const stops =
    palette.gradientStops && palette.gradientStops.length >= 2
      ? palette.gradientStops
      : [palette.background, palette.backgroundEnd];

  const mainGlowStops = stops.map((color, idx) => {
    const percent = Math.round(14 + (idx / (stops.length - 1)) * 72);
    return `${hexToRgba(color, 0.96)} ${percent}%`;
  });

  // Garante leitura nítida nos capítulos com topo mais intenso/escuro
  const lightHeaderIds = new Set([
    'cap-06-sao-joao-copa',
    'cap-08-halloween',
    'cap-09-natal',
  ]);
  const useLightHeader = lightHeaderIds.has(chapter.id);

  const headerInk = useLightHeader ? '#FFFFFF' : palette.ink;
  const headerMuted = useLightHeader ? 'rgba(255, 255, 255, 0.88)' : palette.muted;
  const headerAccent = useLightHeader ? '#FFE69C' : palette.accent;

  return (
    <section
      id={chapter.id}
      aria-labelledby={`${chapter.id}-title`}
      className="relative px-5 pb-24 pt-24 text-center sm:px-8 sm:pb-28 sm:pt-28"
    >
      {/* Camada 1: Gradiente vertical contínuo com bordas transparentes que se intercedem com os capítulos vizinhos */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -bottom-24 inset-x-0 z-0"
        style={{
          background: `linear-gradient(180deg, ${hexToRgba(prevColor, 0)} 0%, ${mainGlowStops.join(', ')}, ${hexToRgba(nextColor, 0)} 100%)`,
        }}
      />

      {/* Camada 2: Bolhas suaves das cores secundárias do capítulo para misturar organicamente */}
      {stops[1] && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-1/4 z-0 h-80 opacity-55"
          style={{
            background: `radial-gradient(ellipse 75% 60% at 22% 50%, ${hexToRgba(stops[1], 0.72)} 0%, transparent 72%)`,
          }}
        />
      )}
      {stops[stops.length - 1] && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-1/4 z-0 h-80 opacity-50"
          style={{
            background: `radial-gradient(ellipse 75% 60% at 78% 50%, ${hexToRgba(stops[stops.length - 1], 0.65)} 0%, transparent 72%)`,
          }}
        />
      )}

      <div className="relative z-10 mx-auto flex max-w-sm flex-col items-center space-y-6 sm:max-w-md sm:space-y-8">
        <header className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-1"
          >
            <div
              className="flex items-center justify-center gap-1.5 text-[9.5px] font-medium uppercase tracking-[0.16em]"
              style={{ color: headerMuted }}
            >
              <span className="tabular-nums font-semibold" style={{ color: headerAccent }}>
                {chapter.indexLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span>{chapter.period}</span>
            </div>

            <h2
              id={`${chapter.id}-title`}
              className="font-serif text-[1.35rem] font-normal leading-tight tracking-tight sm:text-[1.6rem]"
              style={{ color: headerInk, textWrap: 'balance' }}
            >
              {chapter.title}
            </h2>

            <p
              className="mx-auto max-w-[26ch] font-serif text-[12px] italic leading-snug sm:text-[13px]"
              style={{ color: headerMuted }}
            >
              {chapter.shortText}
            </p>
          </motion.div>
        </header>

        <div className="w-full space-y-7 sm:space-y-9">
          {chapter.photoGroups.map((group) => (
            <PhotoCompositions
              key={group.id}
              group={group}
              palette={palette}
              onSelectPhoto={onSelectPhoto}
            />
          ))}

          {chapter.videos && chapter.videos.length > 0 && (
            <div className="flex flex-wrap justify-center gap-3 pt-1">
              {chapter.videos.map((video) => (
                <VideoMemoryCard key={video.id} video={video} palette={palette} />
              ))}
            </div>
          )}

          {chapter.closingNote && (
            <motion.p
              initial={{ opacity: 0, y: 6 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="text-center font-serif text-[11px] italic"
              style={{
                color:
                  chapter.id === 'cap-06-sao-joao-copa' ||
                  chapter.id === 'cap-08-halloween'
                    ? 'rgba(255,255,255,0.9)'
                    : palette.muted,
              }}
            >
              {chapter.closingNote}
            </motion.p>
          )}
        </div>
      </div>
    </section>
  );
}
