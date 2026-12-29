import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import type { PhotoItem } from '../../types/retrospective';
import { BrandLogo } from '../ui/BrandLogo';

interface PreloaderProps {
  photos: PhotoItem[];
  logoSrc?: string;
  logoAlt?: string;
  onDone?: () => void;
}

const MIN_DURATION_MS = 2300;
const MAX_WAIT_MS = 5200;

/**
 * Tela de carregamento que realmente prepara fontes, logo e imagens reais
 * configuradas nos capítulos, com progresso contínuo e transição suave.
 */
export function Preloader({
  photos,
  logoSrc,
  logoAlt,
  onDone,
}: PreloaderProps) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [statusLabel, setStatusLabel] = useState('Preparando memórias…');

  useEffect(() => {
    let cancelled = false;
    const startTime = performance.now();

    const urls = Array.from(
      new Set(
        [logoSrc, ...photos.map((photo) => photo.src)].filter(
          (src): src is string => Boolean(src),
        ),
      ),
    );

    const totalAssets = urls.length + 1; // +1 para fontes web
    let completedAssets = 0;

    const markAssetDone = () => {
      completedAssets += 1;
    };

    // 1. Aguarda carregamento das fontes editoriais
    const fontsTask = (
      document.fonts?.ready
        ? document.fonts.ready.catch(() => undefined)
        : Promise.resolve()
    ).then(() => {
      markAssetDone();
    });

    // 2. Pré-carrega e decodifica imagens reais (logo + capítulos)
    const imagesTask = Promise.all(
      urls.map(
        (src) =>
          new Promise<void>((resolve) => {
            const img = new Image();
            img.onload = async () => {
              try {
                if (typeof img.decode === 'function') {
                  await img.decode();
                }
              } catch {
                // segue mesmo se o navegador não suportar decode assíncrono
              }
              markAssetDone();
              resolve();
            };
            img.onerror = () => {
              markAssetDone();
              resolve();
            };
            img.src = src;
          }),
      ),
    );

    const assetsDone = Promise.race([
      Promise.all([fontsTask, imagesTask]),
      new Promise<void>((resolve) => window.setTimeout(resolve, MAX_WAIT_MS)),
    ]);

    let allReady = false;
    assetsDone.then(() => {
      allReady = true;
    });

    // Atualiza barra e percentual suavemente enquanto o tempo mínimo e os recursos concluem
    const tick = window.setInterval(() => {
      if (cancelled) return;
      const elapsed = performance.now() - startTime;
      const timeRatio = Math.min(elapsed / MIN_DURATION_MS, 1);
      const assetRatio = completedAssets / Math.max(totalAssets, 1);

      const combined = allReady
        ? timeRatio
        : Math.min(timeRatio * 0.65 + assetRatio * 0.35, 0.96);

      const nextPercent = Math.round(Math.min(combined, 1) * 100);
      setProgress(nextPercent);

      if (nextPercent < 38) {
        setStatusLabel('Preparando memórias…');
      } else if (nextPercent < 78) {
        setStatusLabel('Carregando fotos e cores…');
      } else {
        setStatusLabel('Quase pronto…');
      }

      if (allReady && elapsed >= MIN_DURATION_MS) {
        setProgress(100);
        window.clearInterval(tick);
        window.setTimeout(() => {
          if (!cancelled) {
            setVisible(false);
            onDone?.();
          }
        }, 280);
      }
    }, 60);

    return () => {
      cancelled = true;
      window.clearInterval(tick);
    };
  }, [visible, photos, logoSrc, onDone]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Carregando retrospectiva Aurora Terapêutica 2026"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center px-6"
          style={{
            background:
              'linear-gradient(165deg, #FFFDF9 0%, #FCEEE6 45%, #F0F4F9 100%)',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center"
          >
            <BrandLogo src={logoSrc} alt={logoAlt} size="lg" className="mb-4" />

            <p className="text-[9.5px] font-medium tracking-[0.24em] text-[#695C54]">
              AURORA TERAPÊUTICA
            </p>
            <p className="mt-1 font-serif text-3xl font-normal tracking-tight text-[#2C2420] tabular-nums sm:text-4xl">
              2026
            </p>

            {/* Barra de progresso acompanhando carregamento real */}
            <div className="mt-6 h-[3px] w-44 overflow-hidden rounded-full bg-[#2C2420]/10">
              <div
                className="h-full rounded-full transition-all duration-150 ease-out"
                style={{
                  width: `${progress}%`,
                  background:
                    'linear-gradient(90deg, #E05A47 0%, #E03F6E 15%, #F1C40F 28%, #9F7AEA 40%, #DF6B79 52%, #2F6F4E 64%, #63A8DD 76%, #6D4C91 88%, #B92F38 100%)',
                }}
              />
            </div>

            <div className="mt-3 flex items-center gap-2 text-[10.5px] text-[#695C54]">
              <span>{statusLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-medium">{progress}%</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
