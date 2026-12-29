import { AnimatePresence, motion } from 'motion/react';
import { ExternalLink, Film, Instagram, Play, X } from 'lucide-react';
import { useState } from 'react';
import type { ChapterPalette, VideoItem } from '../../types/retrospective';

interface VideoMemoryCardProps {
  video: VideoItem;
  palette: ChapterPalette;
}

/**
 * Cartão leve para vídeos verticais locais ou publicações públicas do Instagram.
 * Não carrega embeds automaticamente; a reprodução ou incorporação ocorre somente após interação.
 */
export function VideoMemoryCard({ video, palette }: VideoMemoryCardProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const [loadInstagramEmbed, setLoadInstagramEmbed] = useState(false);

  const isInstagram = video.sourceType === 'instagram';

  const getInstagramEmbedUrl = (url?: string) => {
    if (!url) return null;
    try {
      const cleaned = url.split('?')[0].replace(/\/+$/, '');
      if (!cleaned.includes('instagram.com/')) return null;
      return `${cleaned}/embed`;
    } catch {
      return null;
    }
  };

  const embedUrl = isInstagram ? getInstagramEmbedUrl(video.instagramUrl) : null;

  return (
    <>
      <div className="w-full max-w-[250px] sm:max-w-[270px]">
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="group relative block w-full overflow-hidden rounded-xl p-2 text-left shadow-paper-soft transition-transform duration-300 active:scale-[0.985]"
          style={{ backgroundColor: palette.surface }}
        >
          <div
            className={`relative w-full overflow-hidden rounded-lg ${
              video.aspect === '9:16' ? 'aspect-[9/16]' : 'aspect-[4/5]'
            }`}
            style={{ backgroundColor: video.placeholderTone }}
          >
            {video.thumbnailSrc ? (
              <img
                src={video.thumbnailSrc}
                alt={video.title}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full flex-col justify-between p-4">
                <div className="flex items-center justify-between text-[11px] font-medium">
                  <span style={{ color: palette.muted }}>
                    {isInstagram ? 'Instagram' : 'Vídeo vertical'}
                  </span>
                  {video.duration && (
                    <span className="tabular-nums" style={{ color: palette.muted }}>
                      {video.duration}
                    </span>
                  )}
                </div>

                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full shadow-paper-soft transition-transform duration-300 group-hover:scale-105"
                  style={{ backgroundColor: palette.surface, color: palette.accent }}
                >
                  {isInstagram ? (
                    <Instagram className="h-5 w-5" />
                  ) : (
                    <Play className="h-5 w-5 translate-x-0.5" />
                  )}
                </div>

                <div className="space-y-0.5">
                  <p className="font-serif text-sm font-medium" style={{ color: palette.ink }}>
                    {video.title}
                  </p>
                </div>
              </div>
            )}

            {video.thumbnailSrc && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/15 transition-colors group-hover:bg-black/25">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-full shadow-md"
                  style={{ backgroundColor: palette.surface, color: palette.accent }}
                >
                  <Play className="h-5 w-5 translate-x-0.5" />
                </span>
              </div>
            )}
          </div>
        </button>

        <div className="mt-2.5 flex items-start justify-between gap-3 px-1">
          <div>
            {video.caption && (
              <p className="font-serif text-[13px] italic leading-snug" style={{ color: palette.muted }}>
                {video.caption}
              </p>
            )}
            {isInstagram && video.instagramUrl && (
              <a
                href={video.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex min-h-[44px] items-center gap-1.5 text-xs font-medium underline decoration-1 underline-offset-4"
                style={{ color: palette.accent }}
              >
                <span>Abrir publicação original</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1612]/80 p-4 backdrop-blur-sm"
            role="dialog"
            aria-modal="true"
            aria-label={video.title}
            onClick={() => setModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm overflow-hidden rounded-2xl p-4 shadow-2xl"
              style={{ backgroundColor: palette.surface, color: palette.ink }}
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-medium" style={{ color: palette.muted }}>
                  {isInstagram ? <Instagram className="h-4 w-4" /> : <Film className="h-4 w-4" />}
                  <span>{video.title}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Fechar reprodutor"
                  className="flex h-11 w-11 items-center justify-center rounded-full"
                  style={{ backgroundColor: palette.background, color: palette.ink }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {!isInstagram ? (
                video.videoSrc ? (
                  <video
                    src={video.videoSrc}
                    controls
                    playsInline
                    autoPlay
                    className="aspect-[9/16] w-full rounded-xl bg-black object-cover"
                  />
                ) : (
                  <div
                    className="flex aspect-[9/16] flex-col items-center justify-center rounded-xl p-6 text-center"
                    style={{ backgroundColor: video.placeholderTone }}
                  >
                    <Film className="mb-3 h-7 w-7 opacity-60" style={{ color: palette.accent }} />
                    <p className="font-serif text-base">Espaço pronto para vídeo vertical</p>
                    <p className="mt-2 text-xs leading-relaxed" style={{ color: palette.muted }}>
                      Configure o caminho do arquivo em <code className="font-mono">videoSrc</code> para
                      reprodução local sob demanda.
                    </p>
                  </div>
                )
              ) : (
                <div className="space-y-4">
                  {loadInstagramEmbed && embedUrl ? (
                    <iframe
                      src={embedUrl}
                      title={video.title}
                      className="h-[420px] w-full rounded-xl border-0 bg-white"
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className="flex aspect-[4/5] flex-col items-center justify-center rounded-xl p-6 text-center"
                      style={{ backgroundColor: video.placeholderTone }}
                    >
                      <Instagram className="mb-3 h-7 w-7" style={{ color: palette.accent }} />
                      <p className="font-serif text-base">Publicação externa do Instagram</p>
                      <p className="mt-2 text-xs leading-relaxed" style={{ color: palette.muted }}>
                        Por desempenho e privacidade, a incorporação é carregada apenas quando você escolhe abrir.
                      </p>
                      {embedUrl && (
                        <button
                          type="button"
                          onClick={() => setLoadInstagramEmbed(true)}
                          className="mt-4 min-h-[44px] rounded-full px-5 py-2.5 text-xs font-medium"
                          style={{ backgroundColor: palette.accent, color: '#FFFDF8' }}
                        >
                          Carregar incorporação
                        </button>
                      )}
                    </div>
                  )}

                  {video.instagramUrl && (
                    <a
                      href={video.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full text-xs font-medium"
                      style={{
                        backgroundColor: palette.background,
                        color: palette.ink,
                      }}
                    >
                      <span>Abrir publicação original no Instagram</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
