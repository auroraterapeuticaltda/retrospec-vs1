import { motion } from 'motion/react';
import { ExternalLink, Maximize2 } from 'lucide-react';
import { useState } from 'react';
import type { ChapterPalette, PhotoAspect, PhotoItem } from '../../types/retrospective';

interface PhotoPlateProps {
  photo: PhotoItem;
  palette: ChapterPalette;
  onSelect?: (photo: PhotoItem) => void;
  priority?: boolean;
  className?: string;
}

const ASPECT_CLASS: Record<PhotoAspect, string> = {
  '3:4': 'aspect-[3/4]',
  '4:5': 'aspect-[4/5]',
  '1:1': 'aspect-square',
  '4:3': 'aspect-[4/3]',
  '16:9': 'aspect-video',
  '9:16': 'aspect-[9/16]',
};

/**
 * Converte links públicos de Reels ou posts do Instagram (incluindo "/reels/")
 * para a URL oficial de incorporação ("/reel/<id>/embed/").
 */
export function getInstagramEmbedUrl(url?: string): string | null {
  if (!url) return null;
  try {
    const cleaned = url.split('?')[0].replace(/\/+$/, '');
    const match = cleaned.match(/instagram\.com\/(?:reels?|p)\/([^/]+)/i);
    if (match?.[1]) {
      const isPost = /instagram\.com\/p\//i.test(cleaned);
      return `https://www.instagram.com/${isPost ? 'p' : 'reel'}/${match[1]}/embed/`;
    }
    return null;
  } catch {
    return null;
  }
}

function SoftPlaceholder({
  tone,
  accentSoft,
}: {
  tone: string;
  accentSoft: string;
}) {
  return (
    <div
      className="h-full w-full"
      style={{
        background: `linear-gradient(150deg, ${tone} 0%, ${accentSoft}66 100%)`,
      }}
    />
  );
}

export function PhotoPlate({
  photo,
  palette,
  onSelect,
  priority = false,
  className = '',
}: PhotoPlateProps) {
  const [imgError, setImgError] = useState(false);
  const embedUrl = getInstagramEmbedUrl(photo.instagramUrl);
  const hasImage = Boolean(photo.src) && !imgError;

  if (embedUrl) {
    return (
      <motion.figure
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.16 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className={`relative ${className}`}
      >
        <div
          className={`relative w-full overflow-hidden rounded-2xl shadow-paper-soft bg-white ${ASPECT_CLASS[photo.aspect]}`}
        >
          <iframe
            src={embedUrl}
            title={photo.alt}
            loading="lazy"
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            allowFullScreen
            className="h-full w-full border-0 bg-white"
          />
        </div>

        <figcaption
          className="mt-1.5 flex flex-col items-center gap-0.5 text-center font-serif text-[10.5px] italic leading-snug"
          style={{ color: palette.muted }}
        >
          {photo.caption && <span>{photo.caption}</span>}
          {photo.instagramUrl && (
            <a
              href={photo.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 not-italic font-sans text-[10px] font-medium underline decoration-1 underline-offset-2 opacity-85 transition-opacity hover:opacity-100"
              style={{ color: palette.accent }}
            >
              <span>Abrir no Instagram</span>
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          )}
        </figcaption>
      </motion.figure>
    );
  }

  return (
    <motion.figure
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative ${className}`}
    >
      <button
        type="button"
        onClick={() => onSelect?.(photo)}
        aria-label={`Ampliar ${photo.plateLabel}: ${photo.caption ?? photo.alt}`}
        className="relative block w-full overflow-hidden rounded-2xl text-center shadow-paper-soft transition-transform duration-300 ease-out active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-4"
        style={{ outlineColor: palette.accent }}
      >
        <div className={`relative w-full overflow-hidden ${ASPECT_CLASS[photo.aspect]}`}>
          {hasImage ? (
            <img
              src={photo.src}
              alt={photo.alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
                photo.objectPosition === 'top' ? 'object-top' : 'object-center'
              }`}
            />
          ) : (
            <SoftPlaceholder
              tone={photo.placeholderTone}
              accentSoft={palette.accentSoft}
            />
          )}

          {!hasImage && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span
                className="text-[10px] font-medium tracking-wider tabular-nums"
                style={{ color: palette.isDark ? '#FFFFFF' : '#2C2420', opacity: 0.68 }}
              >
                {photo.plateLabel}
              </span>
            </div>
          )}

          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
            style={{
              backgroundColor: palette.isDark
                ? 'rgba(30, 22, 41, 0.8)'
                : 'rgba(255, 255, 255, 0.85)',
              color: palette.ink,
            }}
          >
            <Maximize2 className="h-3 w-3" />
          </span>
        </div>
      </button>

      {photo.caption && (
        <figcaption
          className="mt-1.5 text-center font-serif text-[10.5px] italic leading-snug"
          style={{ color: palette.muted }}
        >
          {photo.caption}
        </figcaption>
      )}
    </motion.figure>
  );
}
