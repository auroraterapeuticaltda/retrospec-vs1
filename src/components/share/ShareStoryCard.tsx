import { AnimatePresence, motion } from 'motion/react';
import { Download, Share2, Sun, Cloud, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

type CardTheme = 'sol' | 'ceu';

interface ShareStoryCardProps {
  open: boolean;
  onClose: () => void;
  logoSrc?: string;
}

const CANVAS_W = 1080;
const CANVAS_H = 1920;
const DEFAULT_LOGO = '/assets/webp/logo-aurora.webp';

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${current} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawCardCanvas(
  canvas: HTMLCanvasElement,
  theme: CardTheme,
  rawName: string,
  logoImg: HTMLImageElement | null,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;

  const isSol = theme === 'sol';
  const cleanName = rawName.trim().replace(/\s+/g, ' ');

  // Background gradient
  const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  if (isSol) {
    bg.addColorStop(0, '#FFFDF4');
    bg.addColorStop(0.38, '#FCF3A6');
    bg.addColorStop(0.72, '#F4F8F4');
    bg.addColorStop(1, '#CFE5EC');
  } else {
    bg.addColorStop(0, '#E8F4F8');
    bg.addColorStop(0.32, '#9ACCDB');
    bg.addColorStop(0.7, '#3C7382');
    bg.addColorStop(1, '#184B59');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Soft radiant morning glow behind the logo area
  const centerX = CANVAS_W / 2;
  const sunY = 560;

  const outerGlow = ctx.createRadialGradient(centerX, sunY, 40, centerX, sunY, 640);
  if (isSol) {
    outerGlow.addColorStop(0, 'rgba(242, 228, 98, 0.55)');
    outerGlow.addColorStop(0.45, 'rgba(252, 241, 152, 0.25)');
    outerGlow.addColorStop(1, 'rgba(255, 253, 244, 0)');
  } else {
    outerGlow.addColorStop(0, 'rgba(252, 241, 152, 0.42)');
    outerGlow.addColorStop(0.42, 'rgba(255, 253, 244, 0.16)');
    outerGlow.addColorStop(1, 'rgba(24, 75, 89, 0)');
  }
  ctx.fillStyle = outerGlow;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle decorative sunrise rays
  ctx.save();
  ctx.translate(centerX, sunY);
  const rayCount = 24;
  for (let i = 0; i < rayCount; i += 1) {
    const angle = (Math.PI * 2 * i) / rayCount;
    ctx.save();
    ctx.rotate(angle);
    const rayGrad = ctx.createLinearGradient(0, 175, 0, i % 2 === 0 ? 520 : 410);
    if (isSol) {
      rayGrad.addColorStop(0, i % 2 === 0 ? 'rgba(220, 207, 78, 0.26)' : 'rgba(220, 207, 78, 0.12)');
      rayGrad.addColorStop(1, 'rgba(220, 207, 78, 0)');
    } else {
      rayGrad.addColorStop(0, i % 2 === 0 ? 'rgba(252, 241, 152, 0.26)' : 'rgba(255, 253, 244, 0.11)');
      rayGrad.addColorStop(1, 'rgba(255, 253, 244, 0)');
    }
    ctx.strokeStyle = rayGrad;
    ctx.lineWidth = i % 2 === 0 ? 5 : 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 175);
    ctx.lineTo(0, i % 2 === 0 ? 520 : 410);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // Delicate outer organic washes at bottom
  const bottomMist = ctx.createRadialGradient(220, CANVAS_H - 180, 10, 220, CANVAS_H - 180, 560);
  bottomMist.addColorStop(0, isSol ? 'rgba(154, 204, 219, 0.26)' : 'rgba(207, 227, 213, 0.14)');
  bottomMist.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = bottomMist;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Subtle editorial border frame
  drawRoundedRect(ctx, 56, 56, CANVAS_W - 112, CANVAS_H - 112, 44);
  ctx.strokeStyle = isSol ? 'rgba(24, 75, 89, 0.14)' : 'rgba(255, 253, 244, 0.22)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Inner thin hairline
  drawRoundedRect(ctx, 74, 74, CANVAS_W - 148, CANVAS_H - 148, 34);
  ctx.strokeStyle = isSol ? 'rgba(143, 122, 20, 0.18)' : 'rgba(252, 241, 152, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Small eyebrow at top
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '600 28px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = isSol ? 'rgba(24, 75, 89, 0.72)' : 'rgba(255, 253, 244, 0.85)';
  ctx.letterSpacing = '8px';
  ctx.fillText('RETROSPECTIVA 2026', centerX, 210);
  ctx.letterSpacing = '0px';

  // Logo medallion
  const medallionRadius = 158;
  ctx.save();
  ctx.shadowColor = isSol ? 'rgba(24, 75, 89, 0.10)' : 'rgba(12, 40, 48, 0.25)';
  ctx.shadowBlur = 44;
  ctx.shadowOffsetY = 14;
  ctx.beginPath();
  ctx.arc(centerX, sunY, medallionRadius, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Soft gold ring around medallion
  ctx.beginPath();
  ctx.arc(centerX, sunY, medallionRadius + 14, 0, Math.PI * 2);
  ctx.strokeStyle = isSol ? 'rgba(220, 207, 78, 0.65)' : 'rgba(252, 241, 152, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  if (logoImg && logoImg.naturalWidth > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(centerX, sunY, medallionRadius - 10, 0, Math.PI * 2);
    ctx.clip();

    const maxSize = (medallionRadius - 22) * 1.9;
    const ratio = logoImg.naturalWidth / logoImg.naturalHeight;
    let drawW = maxSize;
    let drawH = maxSize / ratio;
    if (drawH > maxSize) {
      drawH = maxSize;
      drawW = maxSize * ratio;
    }
    ctx.drawImage(logoImg, centerX - drawW / 2, sunY - drawH / 2, drawW, drawH);
    ctx.restore();
  }

  // Headline text: "Eu fui um raio da Aurora em 2026." or "<Nome> foi um raio da Aurora em 2026."
  const firstPart = cleanName ? `${cleanName} foi um raio` : 'Eu fui um raio';
  const secondPart = 'da Aurora em 2026.';
  const textColor = isSol ? '#184B59' : '#FFFDF4';
  const accentColor = isSol ? '#8F7A14' : '#FCF198';
  const subTextColor = isSol ? '#2D5E6B' : 'rgba(255, 253, 244, 0.88)';
  const footerColor = isSol ? 'rgba(24, 75, 89, 0.62)' : 'rgba(255, 253, 244, 0.72)';

  const maxTextWidth = CANVAS_W - 210;
  let headlineSize = 86;
  ctx.font = `500 ${headlineSize}px "Fraunces", Georgia, serif`;
  let firstLines = wrapLines(ctx, firstPart, maxTextWidth);

  while (firstLines.length > 2 && headlineSize > 58) {
    headlineSize -= 6;
    ctx.font = `500 ${headlineSize}px "Fraunces", Georgia, serif`;
    firstLines = wrapLines(ctx, firstPart, maxTextWidth);
  }

  // Ensure second line also fits cleanly
  if (ctx.measureText(secondPart).width > maxTextWidth) {
    while (ctx.measureText(secondPart).width > maxTextWidth && headlineSize > 58) {
      headlineSize -= 4;
      ctx.font = `500 ${headlineSize}px "Fraunces", Georgia, serif`;
    }
    firstLines = wrapLines(ctx, firstPart, maxTextWidth);
  }

  const allHeadlineLines = [...firstLines, secondPart];
  const lineHeight = headlineSize * 1.24;
  const blockHeight = allHeadlineLines.length * lineHeight;
  const headlineStartY = 1015 - (blockHeight - lineHeight) / 2;

  ctx.fillStyle = textColor;
  allHeadlineLines.forEach((line, idx) => {
    const isLast = idx === allHeadlineLines.length - 1;
    if (isLast) {
      ctx.font = `italic 500 ${headlineSize}px "Fraunces", Georgia, serif`;
      ctx.fillStyle = isSol ? '#184B59' : '#FCF198';
    } else {
      ctx.font = `500 ${headlineSize}px "Fraunces", Georgia, serif`;
      ctx.fillStyle = textColor;
    }
    ctx.fillText(line, centerX, headlineStartY + idx * lineHeight);
  });

  // Small sun star divider
  const dividerY = headlineStartY + (allHeadlineLines.length - 1) * lineHeight + 115;
  ctx.strokeStyle = isSol ? 'rgba(143, 122, 20, 0.45)' : 'rgba(252, 241, 152, 0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(centerX - 130, dividerY);
  ctx.lineTo(centerX - 24, dividerY);
  ctx.moveTo(centerX + 24, dividerY);
  ctx.lineTo(centerX + 130, dividerY);
  ctx.stroke();

  // Four-point sparkle diamond in the center
  ctx.save();
  ctx.translate(centerX, dividerY);
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.moveTo(0, -13);
  ctx.quadraticCurveTo(3, -3, 13, 0);
  ctx.quadraticCurveTo(3, 3, 0, 13);
  ctx.quadraticCurveTo(-3, 3, -13, 0);
  ctx.quadraticCurveTo(-3, -3, 0, -13);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Warm supporting copy
  const messageY = dividerY + 95;
  ctx.font = '400 38px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = subTextColor;
  ctx.fillText('Obrigado por iluminar', centerX, messageY);
  ctx.fillText('o nosso primeiro ano.', centerX, messageY + 58);

  // Discreet bottom badge / hashtag line
  ctx.font = '500 28px "Fraunces", Georgia, serif';
  ctx.fillStyle = accentColor;
  ctx.fillText('Nos vemos em 2027', centerX, 1625);

  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = footerColor;
  ctx.letterSpacing = '6px';
  ctx.fillText('AURORA TERAPÊUTICA · PETROLINA · PE', centerX, 1705);
  ctx.letterSpacing = '0px';

  // Subtle decorative baseline dot row
  const dotY = 1765;
  const dotColors = isSol
    ? ['#F2E462', '#9ACCDB', '#3C7382']
    : ['#FCF198', '#CFE3D5', '#9ACCDB'];
  dotColors.forEach((c, idx) => {
    ctx.beginPath();
    ctx.arc(centerX + (idx - 1) * 28, dotY, idx === 1 ? 6 : 4.5, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });
}

export function ShareStoryCard({
  open,
  onClose,
  logoSrc,
}: ShareStoryCardProps) {
  const [theme, setTheme] = useState<CardTheme>('sol');
  const [name, setName] = useState('');
  const [logoImg, setLogoImg] = useState<HTMLImageElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const effectiveLogo = logoSrc || DEFAULT_LOGO;

  // Load logo once for crisp canvas rendering
  useEffect(() => {
    if (!open) return;
    let active = true;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (active) setLogoImg(img);
    };
    img.onerror = () => {
      if (active) setLogoImg(null);
    };
    img.src = effectiveLogo;
    return () => {
      active = false;
    };
  }, [open, effectiveLogo]);

  // Redraw canvas whenever theme, name, logo or fonts are ready
  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const render = () => {
      if (cancelled || !canvasRef.current) return;
      drawCardCanvas(canvasRef.current, theme, name, logoImg);
    };

    render();
    document.fonts?.ready?.then(() => {
      render();
    });

    return () => {
      cancelled = true;
    };
  }, [open, theme, name, logoImg]);

  // Lock page scroll & handle Escape
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((curr) => (curr === msg ? null : curr));
    }, 2800);
  }, []);

  const getPngBlob = useCallback(async (): Promise<Blob | null> => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    await document.fonts?.ready;
    drawCardCanvas(canvas, theme, name, logoImg);
    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob), 'image/png', 0.96);
    });
  }, [theme, name, logoImg]);

  const triggerDownload = useCallback((blob: Blob) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'raio-da-aurora-2026.png';
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1500);
  }, []);

  const handleDownload = useCallback(async () => {
    setBusy(true);
    try {
      const blob = await getPngBlob();
      if (!blob) return;
      triggerDownload(blob);
      showFeedback('Imagem salva para postar no Status ou Story.');
    } finally {
      setBusy(false);
    }
  }, [getPngBlob, triggerDownload, showFeedback]);

  const handleShare = useCallback(async () => {
    setBusy(true);
    try {
      const blob = await getPngBlob();
      if (!blob) return;

      const file = new File([blob], 'raio-da-aurora-2026.png', {
        type: 'image/png',
      });
      const cleanName = name.trim();
      const shareText = cleanName
        ? `${cleanName} foi um raio da Aurora em 2026.`
        : 'Eu fui um raio da Aurora em 2026.';

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        try {
          await navigator.share({
            files: [file],
            title: 'Eu fui um raio da Aurora em 2026',
            text: shareText,
          });
          return;
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') return;
        }
      }

      // Fallback: download image directly on desktop or browsers without file share
      triggerDownload(blob);
      showFeedback('Imagem baixada! Agora é só postar no WhatsApp ou Instagram.');
    } finally {
      setBusy(false);
    }
  }, [getPngBlob, name, triggerDownload, showFeedback]);

  const handleClose = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    onClose();
  }, [onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Criar cartão para compartilhar"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24 }}
          className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-[#12333D]/68 p-3 backdrop-blur-sm pt-safe pb-safe touch-pan-y sm:p-5"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[380px] flex-col overflow-hidden rounded-3xl bg-[#FFFDF6] text-[#184B59] shadow-[0_24px_64px_-16px_rgba(18,51,61,0.45)] sm:max-h-[90dvh]"
          >
            {/* Header pinned at top */}
            <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#184B59]/10 bg-[#FFFDF6] px-4 py-3 sm:px-5">
              <div className="min-w-0">
                <h3 className="font-serif text-[1.05rem] leading-tight text-[#184B59]">
                  Seu cartão 2026
                </h3>
                <p className="truncate text-[11px] text-[#3C7382]">
                  Formato vertical para Status e Stories
                </p>
              </div>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Fechar cartão"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#184B59]/15 bg-[#184B59]/8 text-[#184B59] transition-all hover:bg-[#184B59]/16 active:scale-95 touch-manipulation"
              >
                <X className="h-5 w-5" strokeWidth={2.2} />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex min-h-0 flex-1 flex-col items-center gap-3 overflow-y-auto overflow-x-hidden overscroll-contain px-4 py-3.5 touch-pan-y sm:px-5 sm:py-4">
              {/* Live Canvas Preview — locked against accidental pinch/drag */}
              <div className="relative shrink-0 select-none overflow-hidden rounded-2xl shadow-[0_14px_34px_-14px_rgba(24,75,89,0.32)] ring-1 ring-[#184B59]/10 touch-none">
                <canvas
                  ref={canvasRef}
                  aria-label="Prévia da imagem Eu fui um raio da Aurora em 2026"
                  className="pointer-events-none block aspect-[9/16] max-h-[38dvh] max-w-full w-auto sm:max-h-[45dvh]"
                />
              </div>

              {/* Optional Name Input (16px prevents iOS Safari auto-zoom) */}
              <div className="w-full shrink-0 space-y-2.5">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={24}
                  autoComplete="off"
                  placeholder="Seu nome (opcional)"
                  aria-label="Seu nome (opcional)"
                  className="w-full rounded-xl border border-[#184B59]/18 bg-white px-3.5 py-2.5 text-[16px] leading-snug text-[#184B59] placeholder:text-[14px] placeholder:text-[#3C7382]/60 focus:border-[#3C7382] focus:outline-none focus:ring-2 focus:ring-[#9ACCDB]/45"
                />

                {/* 2 Official Aurora Theme Choices */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTheme('sol')}
                    className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border text-[12px] font-medium transition-all touch-manipulation ${
                      theme === 'sol'
                        ? 'border-[#DCCF4E] bg-[#FCF198]/55 text-[#184B59] shadow-xs'
                        : 'border-[#184B59]/12 bg-white text-[#3C7382] hover:border-[#184B59]/25'
                    }`}
                  >
                    <Sun className="h-3.5 w-3.5 text-[#8F7A14]" />
                    <span>Aurora Sol</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('ceu')}
                    className={`flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border text-[12px] font-medium transition-all touch-manipulation ${
                      theme === 'ceu'
                        ? 'border-[#3C7382] bg-[#184B59] text-[#FFFDF4] shadow-xs'
                        : 'border-[#184B59]/12 bg-white text-[#3C7382] hover:border-[#184B59]/25'
                    }`}
                  >
                    <Cloud className={`h-3.5 w-3.5 ${theme === 'ceu' ? 'text-[#FCF198]' : 'text-[#3C7382]'}`} />
                    <span>Aurora Céu</span>
                  </button>
                </div>
              </div>

              {feedback && (
                <p className="w-full shrink-0 rounded-xl bg-[#CFE3D5]/45 px-3 py-2 text-center text-[11.5px] leading-snug text-[#184B59]">
                  {feedback}
                </p>
              )}
            </div>

            {/* Footer Actions pinned at bottom */}
            <div className="shrink-0 border-t border-[#184B59]/10 bg-white/95 px-4 py-3 sm:px-5 sm:py-3.5">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleShare}
                  className="inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#184B59] px-4 text-[13px] font-medium text-[#FFFDF4] transition-colors hover:bg-[#1E5B6C] active:scale-[0.99] disabled:opacity-60 touch-manipulation"
                >
                  <Share2 className="h-4 w-4" />
                  <span>{busy ? 'Gerando...' : 'Compartilhar imagem'}</span>
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDownload}
                  aria-label="Baixar imagem"
                  className="inline-flex min-h-[46px] items-center justify-center rounded-2xl border border-[#184B59]/18 bg-white px-3.5 text-[#184B59] transition-colors hover:bg-[#F0F8FA] active:scale-[0.98] disabled:opacity-60 touch-manipulation"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
