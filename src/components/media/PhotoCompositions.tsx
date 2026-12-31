import useEmblaCarousel from 'embla-carousel-react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, Images, Minus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import type {
  ChapterPalette,
  PhotoGroupConfig,
  PhotoItem,
} from '../../types/retrospective';
import { PhotoPlate } from './PhotoPlate';

interface PhotoCompositionsProps {
  group: PhotoGroupConfig;
  palette: ChapterPalette;
  onSelectPhoto: (photo: PhotoItem) => void;
}

function CarouselBlock({
  photos,
  palette,
  onSelectPhoto,
}: {
  photos: PhotoItem[];
  palette: ChapterPalette;
  onSelectPhoto: (photo: PhotoItem) => void;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: 'center',
    containScroll: 'trimSnaps',
    dragFree: false,
  });

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [hasSwiped, setHasSwiped] = useState(false);

  const syncState = useCallback(() => {
    if (!emblaApi) return;
    const nextIdx = emblaApi.selectedScrollSnap();
    if (nextIdx > 0) setHasSwiped(true);
    setSelectedIndex(nextIdx);
    setCanPrev(emblaApi.canScrollPrev());
    setCanNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    syncState();
    emblaApi.on('select', syncState);
    emblaApi.on('reInit', syncState);
    return () => {
      emblaApi.off('select', syncState);
      emblaApi.off('reInit', syncState);
    };
  }, [emblaApi, syncState]);

  return (
    <div className="relative">
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex gap-3">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className={
                photos.length === 2
                  ? 'min-w-0 shrink-0 basis-[78%] sm:basis-[68%]'
                  : 'min-w-0 shrink-0 basis-[66%] sm:basis-[56%]'
              }
            >
              <PhotoPlate photo={photo} palette={palette} onSelect={onSelectPhoto} />
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex flex-col items-center gap-1.5">
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => emblaApi?.scrollPrev()}
            disabled={!canPrev}
            aria-label="Foto anterior"
            className="flex h-10 w-10 items-center justify-center rounded-full shadow-paper-soft transition-opacity disabled:opacity-30"
            style={{ backgroundColor: palette.surface, color: palette.ink }}
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <span className="text-[11px] tabular-nums" style={{ color: palette.muted }}>
            {String(selectedIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={() => emblaApi?.scrollNext()}
            disabled={!canNext}
            aria-label="Próxima foto"
            className="flex h-10 w-10 items-center justify-center rounded-full shadow-paper-soft transition-opacity disabled:opacity-30"
            style={{ backgroundColor: palette.surface, color: palette.ink }}
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {!hasSwiped && photos.length > 1 && (
          <p
            className="text-[10px] tracking-wide opacity-75 transition-opacity"
            style={{ color: palette.muted }}
          >
            Deslize para ver mais →
          </p>
        )}
      </div>
    </div>
  );
}

function ExpandableBlock({
  photos,
  palette,
  expandLabel,
  onSelectPhoto,
}: {
  photos: PhotoItem[];
  palette: ChapterPalette;
  expandLabel?: string;
  onSelectPhoto: (photo: PhotoItem) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const preview = photos.slice(0, 2);
  const extra = photos.slice(2);

  return (
    <div className="flex flex-col items-center">
      <div className="grid w-full grid-cols-2 gap-3">
        {preview.map((photo) => (
          <PhotoPlate key={photo.id} photo={photo} palette={palette} onSelect={onSelectPhoto} />
        ))}
      </div>

      <AnimatePresence initial={false}>
        {expanded && extra.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="w-full overflow-hidden"
          >
            <div className="mt-3 grid grid-cols-2 gap-3">
              {extra.map((photo) => (
                <PhotoPlate key={photo.id} photo={photo} palette={palette} onSelect={onSelectPhoto} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {extra.length > 0 && (
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="mt-4 inline-flex min-h-[42px] items-center gap-1.5 rounded-full px-4 py-2 text-[11px] font-medium shadow-paper-soft transition-transform active:scale-[0.98]"
          style={{
            backgroundColor: palette.surface,
            color: palette.ink,
          }}
        >
          {expanded ? (
            <>
              <Minus className="h-3 w-3" style={{ color: palette.accent }} />
              <span>Recolher</span>
            </>
          ) : (
            <>
              <Images className="h-3 w-3" style={{ color: palette.accent }} />
              <span>
                {expandLabel ?? 'Mais fotos'} (+{extra.length})
              </span>
            </>
          )}
        </button>
      )}
    </div>
  );
}

export function PhotoCompositions({
  group,
  palette,
  onSelectPhoto,
}: PhotoCompositionsProps) {
  const { composition, photos, intervention } = group;

  return (
    <div className="flex flex-col items-center space-y-4">
      {intervention && (
        <p
          className="max-w-[30ch] text-center font-serif text-[12.5px] italic leading-snug"
          style={{ color: palette.muted }}
        >
          {intervention}
        </p>
      )}

      <div className="w-full">
        {composition === 'women-panel' && (
          <div className="grid grid-cols-2 gap-3 text-center sm:gap-4">
            {photos.map((photo) => (
              <div key={photo.id}>
                <PhotoPlate photo={photo} palette={palette} onSelect={onSelectPhoto} />
                {photo.tag && (
                  <p
                    className="mt-1.5 text-[10.5px] font-medium tracking-wide"
                    style={{ color: palette.ink }}
                  >
                    {photo.tag}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}

        {composition === 'spotlight' && photos.length > 0 && (
          <div className="space-y-5">
            {photos.map((photo) => (
              <div key={photo.id} className="mx-auto max-w-[320px] sm:max-w-[360px]">
                <PhotoPlate photo={photo} palette={palette} onSelect={onSelectPhoto} />
              </div>
            ))}
          </div>
        )}

        {composition === 'duo' && (
          <div className="grid grid-cols-2 items-center gap-3">
            {photos.map((photo) => (
              <PhotoPlate key={photo.id} photo={photo} palette={palette} onSelect={onSelectPhoto} />
            ))}
          </div>
        )}

        {composition === 'mosaic' && (
          <div className="space-y-3">
            <div className="grid grid-cols-12 items-center gap-3">
              {photos[0] && (
                <div className="col-span-7">
                  <PhotoPlate photo={photos[0]} palette={palette} onSelect={onSelectPhoto} />
                </div>
              )}
              <div className="col-span-5 flex flex-col gap-3">
                {photos[1] && (
                  <PhotoPlate photo={photos[1]} palette={palette} onSelect={onSelectPhoto} />
                )}
                {photos[2] && (
                  <PhotoPlate photo={photos[2]} palette={palette} onSelect={onSelectPhoto} />
                )}
              </div>
            </div>
            {photos.length > 3 && (
              <div className="grid grid-cols-2 gap-3">
                {photos.slice(3).map((photo) => (
                  <PhotoPlate key={photo.id} photo={photo} palette={palette} onSelect={onSelectPhoto} />
                ))}
              </div>
            )}
          </div>
        )}

        {composition === 'stacked' && (
          <div className="mx-auto max-w-[310px]">
            <div className="grid grid-cols-12 items-end">
              {photos[0] && (
                <div className="relative z-10 col-span-8">
                  <PhotoPlate photo={photos[0]} palette={palette} onSelect={onSelectPhoto} />
                </div>
              )}
              {photos[1] && (
                <div className="relative z-20 col-span-6 -ml-8 mt-8">
                  <PhotoPlate photo={photos[1]} palette={palette} onSelect={onSelectPhoto} />
                </div>
              )}
            </div>
          </div>
        )}

        {composition === 'sequence' && (
          <div className="grid grid-cols-3 gap-2.5">
            {photos.map((photo) => (
              <PhotoPlate
                key={photo.id}
                photo={photo}
                palette={palette}
                onSelect={onSelectPhoto}
              />
            ))}
          </div>
        )}

        {composition === 'carousel' && (
          <CarouselBlock
            photos={photos}
            palette={palette}
            onSelectPhoto={onSelectPhoto}
          />
        )}

        {composition === 'expandable' && (
          <ExpandableBlock
            photos={photos}
            palette={palette}
            expandLabel={group.expandLabel}
            onSelectPhoto={onSelectPhoto}
          />
        )}
      </div>
    </div>
  );
}
