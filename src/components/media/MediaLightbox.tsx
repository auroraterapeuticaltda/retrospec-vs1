import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useEffect } from 'react';
import type { PhotoItem } from '../../types/retrospective';
import { getInstagramEmbedUrl } from './PhotoPlate';

interface MediaLightboxProps {
  photo: PhotoItem | null;
  photos: PhotoItem[];
  onClose: () => void;
  onNavigate: (photo: PhotoItem) => void;
}

export function MediaLightbox({
  photo,
  photos,
  onClose,
  onNavigate,
}: MediaLightboxProps) {
  const currentIndex = photo ? photos.findIndex((item) => item.id === photo.id) : -1;
  const hasPrev = currentIndex > 0;
  const hasNext = currentIndex >= 0 && currentIndex < photos.length - 1;

  useEffect(() => {
    if (!photo) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft' && hasPrev) onNavigate(photos[currentIndex - 1]);
      if (event.key === 'ArrowRight' && hasNext) onNavigate(photos[currentIndex + 1]);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [photo, currentIndex, hasPrev, hasNext, photos, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#1e1814]/90 p-4 text-[#f8f4ec] backdrop-blur-md sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={photo.plateLabel}
          onClick={onClose}
        >
          {/* Barra superior limpa */}
          <div
            className="mx-auto flex w-full max-w-3xl items-center justify-between"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 text-xs text-[#dfd5c7]">
              <span>{photo.plateLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{photo.aspect}</span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar visualização"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-[#f8f4ec] transition-colors hover:bg-white/20"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Área central da lâmina */}
          <div
            className="mx-auto my-auto flex w-full max-w-2xl flex-col items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md rounded-md bg-[#fffdf8] p-3 shadow-2xl sm:p-4"
            >
              {photo.instagramUrl && getInstagramEmbedUrl(photo.instagramUrl) ? (
                <div className="space-y-2">
                  <div className="aspect-[3/4] max-h-[62vh] w-full overflow-hidden rounded-xs bg-[#fdf8f6]">
                    <iframe
                      src={getInstagramEmbedUrl(photo.instagramUrl) ?? undefined}
                      title={photo.alt}
                      className="h-full w-full border-0"
                      allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
                      allowFullScreen
                      loading="lazy"
                    />
                  </div>
                  <a
                    href={photo.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block text-center text-[11px] font-medium text-[#6f6257] underline underline-offset-2"
                  >
                    Abrir no Instagram
                  </a>
                </div>
              ) : photo.src ? (
                <img
                  src={photo.src}
                  alt={photo.alt}
                  referrerPolicy="no-referrer"
                  className="max-h-[65vh] w-full rounded-xs object-contain"
                />
              ) : (
                <div
                  className="flex aspect-[4/5] max-h-[62vh] w-full flex-col items-center justify-center rounded-xs p-6 text-center"
                  style={{ backgroundColor: photo.placeholderTone, color: '#2d2620' }}
                >
                  <p className="font-serif text-lg">{photo.plateLabel}</p>
                  <p className="mt-2 max-w-xs text-xs leading-relaxed text-[#6f6257]">
                    Espaço reservado para fotografia real em proporção {photo.aspect}.
                  </p>
                </div>
              )}
            </motion.div>

            {photo.caption && (
              <p className="mt-4 max-w-md text-center font-serif text-sm italic text-[#ebe3d6]">
                {photo.caption}
              </p>
            )}
          </div>

          {/* Navegação inferior */}
          <div
            className="mx-auto flex w-full max-w-3xl items-center justify-between pb-safe"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              disabled={!hasPrev}
              onClick={() => hasPrev && onNavigate(photos[currentIndex - 1])}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-white/10 px-4 text-xs font-medium transition-opacity disabled:opacity-25"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Anterior</span>
            </button>

            <span className="text-xs tabular-nums text-[#cfc4b4]">
              {currentIndex + 1} / {photos.length}
            </span>

            <button
              type="button"
              disabled={!hasNext}
              onClick={() => hasNext && onNavigate(photos[currentIndex + 1])}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full bg-white/10 px-4 text-xs font-medium transition-opacity disabled:opacity-25"
            >
              <span>Próxima</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
