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

const MIN_DURATION_MS = 1400;
const MAX_WAIT_MS = 3200;
const PRIORITY_PHOTO_COUNT = 8;

/**
 * Tela de carregamento leve que prioriza fontes, logo oficial e as primeiras
 * fotos para abrir rápido no 4G e em celulares mais simples.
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
    if (!visible) return;
    let cancelled = false;
    const startTime = performance.now();

    const priorityPhotos = photos
      .map((photo) => photo.src)
      .filter((src): src is string => Boolean(src))
      .slice(0, PRIORITY_PHOTO_COUNT);

    const urls = Array.from(
      new Set([logoSrc, ...priorityPhotos].filter((src): src is string => Boolean(src))),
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
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden px-6"
          style={{
            background:
              'radial-gradient(circle at 50% 34%, rgba(252, 241, 152, 0.42) 0%, rgba(252, 241, 152, 0) 48%), radial-gradient(circle at 18% 82%, rgba(154, 204, 219, 0.32) 0%, rgba(154, 204, 219, 0) 52%), radial-gradient(circle at 86% 78%, rgba(207, 227, 213, 0.36) 0%, rgba(207, 227, 213, 0) 50%), linear-gradient(170deg, #FFFDF4 0%, #F2F9FB 55%, #EAF4F7 100%)',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center text-center"
          >
            <BrandLogo src={logoSrc} alt={logoAlt} size="lg" className="mb-4" />

            <p className="text-[9.5px] font-medium tracking-[0.24em] text-[#3C7382]">
              AURORA TERAPÊUTICA
            </p>
            <p className="mt-1 font-serif text-3xl font-normal tracking-tight text-[#184B59] tabular-nums sm:text-4xl">
              2026
            </p>

            {/* Barra de progresso acompanhando carregamento real nas cores oficiais da Aurora */}
            <div className="mt-6 h-[4px] w-48 overflow-hidden rounded-full bg-[#3C7382]/15">
              <div
                className="h-full rounded-full transition-all duration-150 ease-out"
                style={{
                  width: `${progress}%`,
                  background:
                    'linear-gradient(90deg, #F2E462 0%, #DCCF4E 28%, #CFE3D5 52%, #9ACCDB 76%, #3C7382 100%)',
                }}
              />
            </div>

            <div className="mt-3 flex items-center gap-2 text-[10.5px] text-[#3C7382]">
              <span>{statusLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums font-medium text-[#184B59]">{progress}%</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
